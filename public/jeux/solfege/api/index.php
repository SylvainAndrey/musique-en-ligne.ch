<?php
/* =====================================================================
   Jeux de solfège — serveur du « mode classe »
   ---------------------------------------------------------------------
   Un seul fichier PHP (≥ 7.4), sans base de données ni bibliothèque.
   Chaque partie est un petit fichier JSON dans ./data (verrouillé par
   flock). Les appareils interrogent le serveur toutes les ~0,8 s.
   Aucun résultat n'est conservé : le fichier de la partie (prénoms et
   points) est effacé quelques minutes après la fin de la partie.
   Fonctionne sur tout hébergement mutualisé (o2switch, Infomaniak…).
   ===================================================================== */
declare(strict_types=1);

const ROOM_TTL     = 2 * 3600;   // une partie abandonnée (sans activité) est supprimée après 2 h
const END_KEEP     = 180;        // une partie terminée est supprimée 3 min après la fin (le temps d'afficher le podium)
const MAX_PLAYERS  = 80;
const GRACE_MS     = 1500;       // tolérance réseau après la fin du chrono
const ACTIVE_MS    = 15000;      // un élève est « connecté » s'il a donné signe de vie depuis 15 s
const NAME_MAX     = 20;
const FIRST_MAX    = 15;
const TOP_N        = 10;   // taille du classement affiché
const GUARD        = "<?php http_response_code(404); exit; ?>\n";   // rend les fichiers de données illisibles depuis le web

$DATA_DIR = getenv('MEL_DATA_DIR') ?: __DIR__ . '/data';
$CONF = is_file(__DIR__ . '/config.php') ? (array) require __DIR__ . '/config.php' : [];
const GAMES = ['notes', 'rythme', 'tape'];
const CLASS_MAX = 24;
const LEVEL_MAX = 7;    // niveaux de difficulté (lecture de notes et dictée rythmique)

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

function out(array $a, int $code = 200): void {
    http_response_code($code);
    $a['now'] = nowms();   // heure du serveur : les appareils s'en servent pour se synchroniser
    echo json_encode($a, JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $msg, int $code = 400): void { out(['ok' => false, 'error' => $msg], $code); }
function nowms(): int { return (int) floor(microtime(true) * 1000); }

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') fail('Méthode non autorisée', 405);
$raw = file_get_contents('php://input', false, null, 0, 65536);
$in = json_decode($raw ?: '[]', true);
if (!is_array($in)) fail('Requête invalide');
$a = (string) ($in['a'] ?? '');

if (!is_dir($DATA_DIR) && !@mkdir($DATA_DIR, 0775, true)) fail('Dossier de données inaccessible', 500);

function roomPath(string $code): string {
    global $DATA_DIR;
    if (!preg_match('/^\d{4}$/', $code)) fail('Code de partie invalide');
    return $DATA_DIR . '/room-' . $code . '.php';
}

/* Ouvre une partie, la verrouille, appelle $fn(&$room), réécrit si modifiée. */
function withRoom(string $code, callable $fn) {
    $path = roomPath($code);
    if (!is_file($path)) fail('Partie introuvable. Vérifie le code.', 404);
    $fh = fopen($path, 'c+');
    if (!$fh) fail('Erreur serveur', 500);
    flock($fh, LOCK_EX);
    $json = (string) stream_get_contents($fh);
    if (strncmp($json, GUARD, strlen(GUARD)) === 0) $json = substr($json, strlen(GUARD));
    $room = json_decode($json ?: '', true);
    if (!is_array($room) || roomExpired($room)) { flock($fh, LOCK_UN); fclose($fh); @unlink($path); fail('Partie introuvable.', 404); }
    $before = $json;
    tick($room);
    $res = $fn($room);
    if (!empty($room['_deleted'])) {
        flock($fh, LOCK_UN); fclose($fh); @unlink($path); return $res;
    }
    $after = json_encode($room, JSON_UNESCAPED_UNICODE);
    if ($after !== $before) {
        ftruncate($fh, 0); rewind($fh); fwrite($fh, GUARD . $after); fflush($fh);
    }
    flock($fh, LOCK_UN); fclose($fh);
    return $res;
}

/* ---------------------------------------------------------------
   Code enseignant
   --------------------------------------------------------------- */
function teacherAuth(array $in): void {
    global $CONF;
    // sans api/config.php, personne ne peut créer de partie (le fichier n'est pas sur GitHub)
    if (!is_file(__DIR__ . '/config.php')) fail('Le code enseignant n\'est pas encore installé sur le serveur (api/config.php).', 503);
    $pin = (string) ($CONF['teacher_pin'] ?? '');
    if ($pin === '') return;                       // aucun code défini : accès libre
    if (!hash_equals($pin, (string) ($in['pin'] ?? ''))) { usleep(500000); fail('Code enseignant incorrect.', 401); }
}

/* Une partie terminée depuis plus de END_KEEP secondes n'existe plus. */
function roomExpired(array $room): bool {
    return ($room['phase'] ?? '') === 'end' && !empty($room['endedAt']) && $room['endedAt'] < time() - END_KEEP;
}
function className(string $c): string {
    $c = trim(preg_replace('/\s+/u', ' ', $c) ?? '');
    $c = preg_replace("/[^\p{L}\p{N} '\/.-]/u", '', $c) ?? '';
    return mb_substr($c, 0, CLASS_MAX);
}
function readJsonFile(string $path): ?array {
    if (!is_file($path)) return null;
    $fh = fopen($path, 'r'); if (!$fh) return null;
    flock($fh, LOCK_SH); $json = (string) stream_get_contents($fh); flock($fh, LOCK_UN); fclose($fh);
    if (strncmp($json, GUARD, strlen(GUARD)) === 0) $json = substr($json, strlen(GUARD));
    $d = json_decode($json, true);
    return is_array($d) ? $d : null;
}

/* Efface les parties terminées ou abandonnées, et les anciens classements s'il en reste. */
function cleanup(): void {
    global $DATA_DIR;
    foreach (glob($DATA_DIR . '/room-*.php') ?: [] as $f) {
        if (@filemtime($f) < time() - ROOM_TTL) { @unlink($f); continue; }
        $r = readJsonFile($f);
        if ($r !== null && roomExpired($r)) @unlink($f);
    }
    foreach (glob($DATA_DIR . '/board-*.php') ?: [] as $f) @unlink($f);
}

function activePlayers(array $room, int $now): array {
    return array_filter($room['players'], fn($p) => $now - ($p['seen'] ?? 0) < ACTIVE_MS);
}

/* Transitions automatiques : fin du chrono ou tout le monde a répondu. */
function tick(array &$room): void {
    if (($room['phase'] ?? '') !== 'question') return;
    $now = nowms(); $qi = (string) $room['qi'];
    $active = activePlayers($room, $now);
    $all = count($active) > 0;
    foreach ($active as $p) if (!isset($p['ans'][$qi])) { $all = false; break; }
    if ($now > $room['q']['end'] + GRACE_MS || ($all && $now > $room['q']['open'])) reveal($room);
}

/* Rythme à taper : évaluation des frappes (même calcul que MEL.scoreTaps dans assets/solfege.js).
   $on = attaques attendues (en temps), $beat = durée d'un temps (ms), $taps = frappes (ms depuis le début de la mesure).
   Un décalage constant jusqu'à ±250 ms (latence de l'appareil, des haut-parleurs) est compensé. */
function scoreTaps(array $on, float $beat, array $taps, int $nb = 4): array {
    $n = count($on); $exp = array_map(fn($o) => $o * $beat, $on);
    $gap = 1.0; for ($i = 1; $i < $n; $i++) $gap = min($gap, $on[$i] - $on[$i - 1]);
    $okTol = min(160, 0.45 * $gap * $beat, 0.2 * $beat + 40); $goodTol = $okTol * 0.5;
    $T = array_values(array_filter($taps, fn($t) => $t > -0.6 * $beat && $t < ($nb + 0.6) * $beat));
    sort($T); $T = array_slice($T, 0, 96);
    $shifts = [0.0];
    foreach ($T as $t) foreach ($exp as $e) if (abs($t - $e) <= 250) $shifts[] = $t - $e;
    $best = null;
    foreach ($shifts as $sh) {
        $used = array_fill(0, count($T), false); $pts = 0; $st = [];
        foreach ($exp as $e) {
            $bi = -1; $bd = 1e9;
            foreach ($T as $i => $t) { $d = abs($t - $sh - $e); if (!$used[$i] && $d < $bd) { $bd = $d; $bi = $i; } }
            if ($bi >= 0 && $bd <= $okTol) { $used[$bi] = true; if ($bd <= $goodTol) { $pts += 1; $st[] = 'good'; } else { $pts += 0.6; $st[] = 'okay'; } }
            else $st[] = 'miss';
        }
        $extras = count(array_filter($used, fn($u) => !$u)); $score = $pts - 0.5 * $extras;
        if ($best === null || $score > $best['score'] + 1e-9 || (abs($score - $best['score']) < 1e-9 && abs($sh) < abs($best['sh'])))
            $best = ['score' => $score, 'sh' => $sh, 'st' => $st, 'used' => $used, 'extras' => $extras];
    }
    $acc = $n ? max(0, min(1, $best['score'] / $n)) : 0;
    $marks = [];
    foreach ($T as $i => $t) $marks[] = ['b' => round(($t - $best['sh']) / $beat, 3), 'ok' => $best['used'][$i]];
    return ['acc' => $acc, 'st' => $best['st'], 'shift' => (int) round($best['sh']), 'extras' => $best['extras'], 'marks' => $marks];
}

/* Polyrythmies : les élèves sont répartis en deux groupes, dans l'ordre d'arrivée (1er groupe 1, 2e groupe 2, 3e groupe 1…). */
function groupOf(array $room, string $pid): int {
    $i = array_search($pid, array_map('strval', array_keys((array) $room['players'])), true);
    return $i === false ? 0 : $i % 2;
}
function isPoly(array $q): bool { return isset($q['tap']['on2']); }

function reveal(array &$room): void {
    $qi = (string) $room['qi'];
    $nc = (int) $room['q']['nc'];
    $seq = $room['q']['seq'] ?? null;
    $poly = isPoly($room['q']); $n1 = 0; $ng = [0, 0];
    if (isset($room['q']['tap'])) { $n1 = count($room['q']['tap']['on']); $nc = $n1 + ($poly ? count($room['q']['tap']['on2']) : 0); }
    // question à une réponse : nombre de réponses par choix ; suite de notes : bonnes réponses par note
    // rythme à taper : notes réussies, à la suite pour les deux voix d'une polyrythmie
    $counts = array_fill(0, $seq ? count($seq) : $nc, 0); $answered = 0; $correct = 0;
    foreach ($room['players'] as $id => &$p) {
        if (isset($p['ans'][$qi])) {
            $r = $p['ans'][$qi]; $answered++;
            $off = ($poly && ($r['g'] ?? 0) === 1) ? $n1 : 0;
            if ($poly) $ng[$r['g'] ?? 0]++;
            if ($seq) { foreach ($seq as $k => $want) if ((($r['c'][$k] ?? -1)) === $want) $counts[$k]++; }
            elseif (isset($r['st'])) { foreach ($r['st'] as $k => $x) if ($x !== 'miss' && isset($counts[$off + $k])) $counts[$off + $k]++; }
            elseif (isset($counts[$r['c']])) $counts[$r['c']]++;
            if ($r['ok']) $correct++;
        } else {
            $p['streak'] = 0;
        }
    }
    unset($p);
    $room['q']['stats'] = ['counts' => $counts, 'answered' => $answered, 'correct' => $correct];
    if ($poly) $room['q']['stats']['ng'] = $ng;
    $room['phase'] = 'reveal';
    $room['v']++;
}

/* Prénom : lettres, espaces, traits d'union et apostrophes seulement ; majuscule initiale. */
function firstName(string $n): string {
    $n = trim(preg_replace('/\s+/u', ' ', $n) ?? '');
    $n = str_replace('’', "'", $n);
    if (!preg_match("/^\p{L}[\p{L}' -]*$/u", $n)) return '';
    $n = mb_substr($n, 0, FIRST_MAX);
    // « jean-marc » → « Jean-Marc », « LÉA » → « Léa »
    return preg_replace_callback("/(^|[ '-])(\p{L})(\p{L}*)/u",
        fn($m) => $m[1] . mb_strtoupper($m[2]) . mb_strtolower($m[3]), $n) ?? $n;
}
function sanitizeName(string $n): string {
    $n = preg_replace('/[\x00-\x1F\x7F<>]/u', '', $n) ?? '';
    $n = trim(preg_replace('/\s+/u', ' ', $n) ?? '');
    return mb_substr($n, 0, NAME_MAX);
}

function publicCfg(array $cfg): array {
    return array_intersect_key($cfg, array_flip(['game', 'clef', 'level', 'n', 'time', 'show', 'tempo', 'class', 'book', 'ex', 'variant']));
}

function shownScore(array $room, array $p): int {
    if ($room['phase'] !== 'question') return (int) $p['score'];
    $a = $p['ans'][(string) $room['qi']] ?? null;
    return (int) $p['score'] - ($a ? (int) $a['pts'] : 0);
}
function shownStreak(array $room, array $p): int {
    if ($room['phase'] !== 'question') return (int) $p['streak'];
    $a = $p['ans'][(string) $room['qi']] ?? null;
    return ($a && $a['ok']) ? (int) $p['streak'] - 1 : (int) $p['streak'];
}
function ranking(array $room): array {
    $list = [];
    foreach ($room['players'] as $id => $p) $list[] = ['id' => $id, 'score' => shownScore($room, $p)];
    usort($list, fn($x, $y) => $y['score'] <=> $x['score']);
    $rank = []; $prev = null; $r = 0;
    foreach ($list as $i => $e) { if ($e['score'] !== $prev) { $r = $i + 1; $prev = $e['score']; } $rank[$e['id']] = $r; }
    return $rank;
}

/* Vue de la partie : complète pour l'enseignant·e, réduite pour un élève. */
function view(array $room, bool $host, ?string $pid): array {
    $now = nowms(); $qi = (string) $room['qi'];
    $v = [
        'ok' => true, 'v' => $room['v'], 'phase' => $room['phase'], 'qi' => $room['qi'],
        'cfg' => publicCfg($room['cfg']), 'nPlayers' => count($room['players']),
    ];
    if (in_array($room['phase'], ['question', 'reveal'], true)) {
        $q = $room['q'];
        $answered = 0;
        foreach ($room['players'] as $p) if (isset($p['ans'][$qi])) $answered++;
        $v['nAnswered'] = $answered;
        $v['q'] = [
            'kind' => $q['kind'], 'pub' => $q['pub'], 'nc' => $q['nc'], 'time' => $q['time'],
            'openIn' => $q['open'] - $now, 'endIn' => $q['end'] - $now, 'len' => isset($q['seq']) ? count($q['seq']) : 0,
            'openAt' => $q['open'], 'endAt' => $q['end'],
        ];
        if ($host) $v['q']['priv'] = $q['priv'];
        if ($host || $room['phase'] === 'reveal') { $v['q']['ans'] = $q['ans']; if (isset($q['seq'])) $v['q']['seq'] = $q['seq']; }
        if ($room['phase'] === 'reveal') $v['q']['stats'] = $q['stats'];
    }
    $rank = ranking($room);
    if ($host) {
        $players = [];
        foreach ($room['players'] as $id => $p) {
            $a = $p['ans'][$qi] ?? null;
            $players[] = [
                'id' => $id, 'name' => $p['name'], 'score' => shownScore($room, $p), 'streak' => shownStreak($room, $p),
                'rank' => $rank[$id] ?? 0, 'on' => $now - $p['seen'] < ACTIVE_MS, 'grp' => groupOf($room, (string) $id),
                'answered' => $a !== null,
                'last' => ($a && $room['phase'] !== 'question') ? ['ok' => $a['ok'], 'pts' => $a['pts'], 'ms' => $a['ms'], 'c' => $a['c'], 'k' => $a['k'] ?? null, 'acc' => $a['acc'] ?? null] : null,
            ];
        }
        usort($players, fn($x, $y) => $y['score'] <=> $x['score'] ?: strcmp($x['name'], $y['name']));
        $v['players'] = $players;
    } elseif ($pid !== null && isset($room['players'][$pid])) {
        $p = $room['players'][$pid];
        $me = ['name' => $p['name'], 'score' => shownScore($room, $p), 'streak' => shownStreak($room, $p), 'rank' => $rank[$pid] ?? 0, 'grp' => groupOf($room, $pid)];
        $a = $p['ans'][$qi] ?? null;
        if ($a) $me['ans'] = $room['phase'] === 'question' ? ['c' => $a['c']] : $a;
        $v['me'] = $me;
        if ($room['phase'] === 'end') {
            $top = [];
            foreach ($room['players'] as $id => $pp) $top[] = ['name' => $pp['name'], 'score' => $pp['score'], 'rank' => $rank[$id]];
            usort($top, fn($x, $y) => $x['rank'] <=> $y['rank']);
            $v['top'] = array_slice($top, 0, TOP_N);
        }
    }
    return $v;
}

function hostAuth(array $room, array $in): void {
    if (!hash_equals($room['hostKey'], (string) ($in['key'] ?? ''))) fail('Accès refusé', 403);
}
function playerAuth(array $room, array $in): string {
    $pid = (string) ($in['pid'] ?? '');
    if (!isset($room['players'][$pid])) fail('Tu ne fais plus partie de cette partie.', 410);
    if (!hash_equals($room['players'][$pid]['tok'], (string) ($in['tok'] ?? ''))) fail('Accès refusé', 403);
    return $pid;
}
function clampInt($v, int $lo, int $hi, int $def): int {
    if (!is_numeric($v)) return $def;
    return max($lo, min($hi, (int) $v));
}

switch ($a) {

/* ---------- Enseignant·e : créer une partie ---------- */
case 'create':
    teacherAuth($in);
    cleanup();
    $c = is_array($in['cfg'] ?? null) ? $in['cfg'] : [];
    $cfg = [
        'class' => className((string) ($c['class'] ?? '')),
        'game'  => in_array($c['game'] ?? '', GAMES, true) ? $c['game'] : 'notes',
        'clef'  => in_array($c['clef'] ?? '', ['sol', 'fa', 'mix'], true) ? $c['clef'] : 'sol',
        'level' => clampInt($c['level'] ?? 1, 1, LEVEL_MAX, 1),
        'variant' => in_array($c['variant'] ?? '', ['9h', '10h', '11h'], true) ? $c['variant'] : '',
        'n'     => clampInt($c['n'] ?? 10, 1, 50, 10),
        'time'  => clampInt($c['time'] ?? 10, 3, 60, 10),
        'show'  => !empty($c['show']),
        'tempo' => clampInt($c['tempo'] ?? 80, 50, 140, 80),
        'book'  => ($c['book'] ?? '') === 'ex' ? 'ex' : '',
        'ex'    => clampInt($c['ex'] ?? 1, 1, 99, 1),
    ];
    for ($i = 0; $i < 50; $i++) {
        $code = (string) random_int(1000, 9999);
        $fh = @fopen(roomPath($code), 'x');
        if ($fh) break;
    }
    if (empty($fh)) fail('Impossible de créer la partie, réessaie.', 500);
    $room = [
        'code' => $code, 'hostKey' => bin2hex(random_bytes(16)), 'created' => time(),
        'v' => 1, 'phase' => 'lobby', 'qi' => -1, 'q' => null, 'cfg' => $cfg, 'players' => new stdClass(),
    ];
    fwrite($fh, GUARD . json_encode($room, JSON_UNESCAPED_UNICODE)); fclose($fh);
    out(['ok' => true, 'code' => $code, 'key' => $room['hostKey']]);

/* ---------- Élève : rejoindre ---------- */
case 'join':
    $code = (string) ($in['code'] ?? '');
    $res = withRoom($code, function (array &$room) use ($in) {
        if (!is_array($room['players'])) $room['players'] = [];
        $pid = (string) ($in['pid'] ?? '');
        if ($pid !== '' && isset($room['players'][$pid]) && hash_equals($room['players'][$pid]['tok'], (string) ($in['tok'] ?? ''))) {
            $room['players'][$pid]['seen'] = nowms();
            return ['ok' => true, 'pid' => $pid, 'tok' => $room['players'][$pid]['tok'], 'name' => $room['players'][$pid]['name']];
        }
        $first = firstName((string) ($in['first'] ?? $in['name'] ?? ''));
        if ($first === '') fail('Écris ton vrai prénom (lettres seulement).');
        $name = $first;
        if (count($room['players']) >= MAX_PLAYERS) fail('La partie est complète.');
        $taken = array_map(fn($p) => mb_strtolower($p['name']), array_values($room['players']));
        // même prénom déjà dans la partie : « Léa 2 », « Léa 3 »…
        $base = $name; $n = 2;
        while (in_array(mb_strtolower($name), $taken, true)) { $name = mb_substr($base, 0, NAME_MAX - 2) . ' ' . $n++; }
        $pid = 'p' . bin2hex(random_bytes(5)); $tok = bin2hex(random_bytes(12));
        $room['players'][$pid] = ['name' => $name, 'tok' => $tok, 'score' => 0, 'streak' => 0, 'seen' => nowms(), 'ans' => []];
        $room['v']++;
        return ['ok' => true, 'pid' => $pid, 'tok' => $tok, 'name' => $name];
    });
    out($res);

/* ---------- Tous : état de la partie (interrogé en boucle) ---------- */
case 'state':
    $code = (string) ($in['code'] ?? '');
    $res = withRoom($code, function (array &$room) use ($in) {
        if (!is_array($room['players'])) $room['players'] = (array) $room['players'];
        if (isset($in['key'])) { hostAuth($room, $in); return view($room, true, null); }
        $pid = playerAuth($room, $in);
        $now = nowms();
        if ($now - $room['players'][$pid]['seen'] > 4000) $room['players'][$pid]['seen'] = $now;
        if (isset($in['v']) && (int) $in['v'] === $room['v']) return ['ok' => true, 'same' => true, 'v' => $room['v']];
        return view($room, false, $pid);
    });
    out($res);

/* ---------- Élève : répondre ---------- */
case 'answer':
    $code = (string) ($in['code'] ?? '');
    $res = withRoom($code, function (array &$room) use ($in) {
        $pid = playerAuth($room, $in);
        $now = nowms();
        $room['players'][$pid]['seen'] = $now;
        if ($room['phase'] !== 'question' || (int) ($in['qi'] ?? -1) !== $room['qi']) return ['ok' => true, 'late' => true];
        $q = $room['q']; $qi = (string) $room['qi'];
        $p = &$room['players'][$pid];
        if (!is_array($p['ans'])) $p['ans'] = (array) $p['ans'];
        if (isset($p['ans'][$qi])) return ['ok' => true, 'already' => true];
        if ($now > $q['end'] + GRACE_MS) return ['ok' => true, 'late' => true];
        $seq = $q['seq'] ?? null;
        if (isset($q['tap'])) {
            // rythme à taper : la liste des frappes (ms depuis le début de la mesure)
            $raw = $in['c'] ?? null;
            if (!is_array($raw)) fail('Réponse invalide');
            $taps = [];
            foreach (array_slice(array_values($raw), 0, 128) as $x) if (is_numeric($x)) $taps[] = max(-5000, min(60000, (float) $x));
            $g = isPoly($q) ? groupOf($room, $pid) : 0;
            $sc = scoreTaps($g === 1 ? $q['tap']['on2'] : $q['tap']['on'], (float) $q['tap']['beat'], $taps, (int) ($q['tap']['nb'] ?? 4));
            $ok = $sc['acc'] >= 0.8;
            $pts = (int) round(1000 * $sc['acc']);
            if ($ok) { $p['streak']++; $pts += 50 * min(max(0, $p['streak'] - 1), 5); }
            else $p['streak'] = 0;
            $p['score'] += $pts;
            $p['ans'][$qi] = ['c' => 0, 'ok' => $ok, 'pts' => $pts, 'ms' => 0, 'acc' => (int) round($sc['acc'] * 100),
                'st' => $sc['st'], 'marks' => $sc['marks'], 'shift' => $sc['shift'], 'g' => $g];
            unset($p);
            $room['v']++;
            tick($room);
            return ['ok' => true];
        }
        if ($seq) {
            // suite de notes : une réponse par note, dans l'ordre
            $raw = $in['c'] ?? null;
            if (!is_array($raw) || count($raw) !== count($seq)) fail('Réponse invalide');
            $c = array_map(fn($x) => clampInt($x, 0, $q['nc'] - 1, 0), array_values($raw));
            $good = 0; foreach ($seq as $k => $want) if ($c[$k] === $want) $good++;
            $frac = $good / count($seq);
        } else {
            $c = clampInt($in['c'] ?? -1, -1, $q['nc'] - 1, -1);
            if ($c < 0) fail('Réponse invalide');
            $frac = $c === $q['ans'] ? 1 : 0;
            $good = $frac;
        }
        $limit = $q['time'] * 1000;
        $serverMs = max(0, $now - $q['open']);
        $ms = clampInt($in['ms'] ?? $serverMs, 0, $limit, $serverMs);
        if ($ms > $serverMs + 1000) $ms = min($serverMs, $limit);     // garde-fou
        $ok = $frac >= 1;
        // points selon la rapidité, au prorata des notes justes ; bonus de série si tout est juste
        $pts = (int) round((1000 - 500 * min(1, $ms / $limit)) * $frac);
        if ($ok) { $p['streak']++; $pts += 50 * min(max(0, $p['streak'] - 1), 5); }
        else $p['streak'] = 0;
        $p['score'] += $pts;
        $p['ans'][$qi] = ['c' => $c, 'ok' => $ok, 'pts' => $pts, 'ms' => $ms, 'k' => $good];
        unset($p);
        $room['v']++;
        tick($room);
        return ['ok' => true];
    });
    out($res);

/* ---------- Enseignant·e : piloter la partie ---------- */
case 'host':
    $code = (string) ($in['code'] ?? '');
    $res = withRoom($code, function (array &$room) use ($in) {
        hostAuth($room, $in);
        if (!is_array($room['players'])) $room['players'] = (array) $room['players'];
        $op = (string) ($in['op'] ?? '');
        $now = nowms();
        switch ($op) {
            case 'question':
                $q = is_array($in['q'] ?? null) ? $in['q'] : fail('Question manquante');
                $nc = clampInt($q['nc'] ?? 0, 2, 12, 0);
                $time = clampInt($q['time'] ?? $room['cfg']['time'], 3, 120, 10);
                $open = clampInt($q['openIn'] ?? 0, 0, 30000, 0);
                $seq = null;
                if (is_array($q['seq'] ?? null) && count($q['seq']) >= 1 && count($q['seq']) <= 16)
                    $seq = array_map(fn($x) => clampInt($x, 0, $nc - 1, 0), array_values($q['seq']));
                $room['qi']++;
                $room['q'] = [
                    'kind' => (string) ($q['kind'] ?? ''), 'pub' => $q['pub'] ?? null, 'priv' => $q['priv'] ?? null,
                    'nc' => $nc, 'ans' => clampInt($q['ans'] ?? 0, 0, $nc - 1, 0), 'time' => $time,
                    'open' => $now + $open, 'end' => $now + $open + $time * 1000,
                ];
                if ($seq) $room['q']['seq'] = $seq;
                if (is_array($q['tap'] ?? null) && is_array($q['tap']['on'] ?? null)) {
                    $nb = clampInt($q['tap']['nb'] ?? 4, 1, 16, 4);
                    $on = array_slice(array_values(array_filter($q['tap']['on'], 'is_numeric')), 0, 96);
                    $room['q']['tap'] = ['on' => array_map(fn($x) => max(0, min($nb, (float) $x)), $on),
                        'beat' => max(150, min(3000, (float) ($q['tap']['beat'] ?? 600))), 'nb' => $nb];
                    if (is_array($q['tap']['on2'] ?? null)) {
                        $on2 = array_slice(array_values(array_filter($q['tap']['on2'], 'is_numeric')), 0, 96);
                        $room['q']['tap']['on2'] = array_map(fn($x) => max(0, min($nb, (float) $x)), $on2);
                    }
                }
                $room['phase'] = 'question';
                break;
            case 'reveal':
                if ($room['phase'] === 'question') reveal($room);
                break;
            case 'end':
                if ($room['phase'] === 'question') reveal($room);
                $room['phase'] = 'end';
                $room['endedAt'] = time();   // la partie sera effacée END_KEEP secondes plus tard
                break;
            case 'restart':
                foreach ($room['players'] as &$p) { $p['score'] = 0; $p['streak'] = 0; $p['ans'] = []; }
                unset($p);
                $room['qi'] = -1; $room['q'] = null; $room['phase'] = 'lobby'; unset($room['endedAt']);
                if (is_array($in['cfg'] ?? null)) {
                    $c = $in['cfg'];
                    if (isset($c['level'])) $room['cfg']['level'] = clampInt($c['level'], 1, LEVEL_MAX, 1);
                    if (isset($c['clef']) && in_array($c['clef'], ['sol', 'fa', 'mix'], true)) $room['cfg']['clef'] = $c['clef'];
                }
                break;
            case 'kick':
                unset($room['players'][(string) ($in['pid'] ?? '')]);
                break;
            case 'close':
                $room['_deleted'] = true;
                return ['ok' => true];
            default:
                fail('Action inconnue');
        }
        $room['v']++;
        return view($room, true, null);
    });
    out($res);

/* ---------- Enseignant·e : vérification du code (aucun classement n'est enregistré) ---------- */
case 'classes':
    teacherAuth($in);
    cleanup();
    out(['ok' => true, 'classes' => []]);

default:
    fail('Action inconnue');
}
