import type { EngineRenderer } from './types';

/**
 * Escape game : chaque groupe choisit son numéro, puis débloque les énigmes une à une en entrant
 * le code ou le mot de passe trouvé. Les réponses ne figurent jamais en clair dans le site : on
 * compare l'empreinte SHA-256 de la saisie (normalisée) à l'empreinte attendue.
 * La progression de chaque groupe est gardée dans le navigateur (localStorage) ; à la dernière
 * énigme, le groupe est envoyé vers la page de félicitations.
 */

interface Extract {
  label: string;
  /** Fichier audio ; absent tant que l'extrait n'a pas été fourni. */
  src?: string;
}

interface Question {
  text: string;
  /** Réponses proposées : [lettre, libellé]. */
  options: [string, string][];
}

interface Enigme {
  number: number;
  title: string;
  /** Consigne de l'énigme, affichée quand l'énigme se débloque. */
  statement?: string;
  /** Partie musicale de la fiche (portée, rythmes, tableau…). */
  image?: string;
  imageAlt?: string;
  /** Largeur d'affichage maximale de l'image, en pixels. */
  imageWidth?: number;
  questions?: Question[];
  /** Texte propre à chaque groupe (ex. les indices de la dernière énigme), une ligne par entrée. */
  textByGroup?: Record<string, string[]>;
  /** Phrase finale mise en évidence sous le contenu. */
  closing?: string;
  /** Ce que le groupe doit saisir, ex. « le code secret (4 chiffres) ». */
  prompt: string;
  help?: string;
  /** Empreinte de la réponse, identique pour tous les groupes… */
  hash?: string;
  /** … ou une empreinte par groupe (clé = numéro du groupe). */
  hashByGroup?: Record<string, string>;
  extracts?: Extract[];
  numeric?: boolean;
}

interface EscapeData {
  id: string;
  groups: number;
  enigmes: Enigme[];
  successUrl: string;
}

const SALT = 'musique-en-ligne/escape';

function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
}

async function fingerprint(enigme: number, answer: string): Promise<string> {
  const data = new TextEncoder().encode(`${SALT}/${enigme}/${normalize(answer)}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function storageKey(data: EscapeData, group: number) {
  return `mel_escape_${data.id}_groupe_${group}`;
}
function loadProgress(data: EscapeData, group: number): number {
  try {
    return Number(localStorage.getItem(storageKey(data, group)) ?? '0') || 0;
  } catch {
    return 0;
  }
}
function saveProgress(data: EscapeData, group: number, solved: number) {
  try {
    localStorage.setItem(storageKey(data, group), String(solved));
  } catch {
    /* navigation privée : la progression n'est simplement pas gardée */
  }
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ------------------------------------------------------------------------------------------
 * Indices de la dernière énigme adaptés par l'enseignant
 * L'enveloppe finale peut être cachée à un autre endroit selon la salle : l'enseignant réécrit
 * les indices de chaque groupe avant la partie. Comme le site n'a pas de serveur, les indices
 * voyagent dans un lien (« #indices=… ») que les groupes ouvrent ou scannent (code QR) ; ils sont
 * ensuite gardés dans le navigateur. Les mots de passe finaux, eux, ne changent pas.
 * ---------------------------------------------------------------------------------------- */
type Clues = Record<string, string[]>;
const HASH_KEY = 'indices';

function cluesKey(data: EscapeData) {
  return `mel_escape_${data.id}_indices`;
}
function loadClues(data: EscapeData): Clues | null {
  try {
    const raw = localStorage.getItem(cluesKey(data));
    return raw ? (JSON.parse(raw) as Clues) : null;
  } catch {
    return null;
  }
}
function saveClues(data: EscapeData, clues: Clues | null) {
  try {
    if (clues) localStorage.setItem(cluesKey(data), JSON.stringify(clues));
    else localStorage.removeItem(cluesKey(data));
  } catch {
    /* navigation privée : les indices ne sont gardés que le temps de la page */
  }
}

/** Partie lancée par un lien de l'enseignant : l'appareil est alors verrouillé (pas de réglages). */
function gameKey(data: EscapeData) {
  return `mel_escape_${data.id}_partie`;
}
function teacherKey(data: EscapeData) {
  return `mel_escape_${data.id}_enseignant`;
}
function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeItem(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* navigation privée */
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64Url(text: string): Uint8Array {
  const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}
/** « z… » = JSON compressé (liens plus courts, code QR plus lisible) ; « j… » = JSON brut (navigateurs anciens). */
async function encodeClues(clues: Clues): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(clues));
  if (typeof CompressionStream !== 'undefined') {
    return 'z' + toBase64Url(await pipe(json, new CompressionStream('deflate-raw')));
  }
  return 'j' + toBase64Url(json);
}
async function decodeClues(text: string): Promise<Clues | null> {
  try {
    let bytes = fromBase64Url(text.slice(1));
    if (text[0] === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== 'object') return null;
    const clean: Clues = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (Array.isArray(v)) clean[k] = v.map((line) => String(line)).slice(0, 20);
    }
    return clean;
  } catch {
    return null;
  }
}

export const renderEscapeGame: EngineRenderer = (container, rawData, ctx) => {
  const data = rawData as unknown as EscapeData;
  const wrap = document.createElement('div');
  wrap.className = 'esc';
  container.appendChild(wrap);

  let group = 0;
  /** Énigme dont les indices dépendent du groupe (la dernière enveloppe), si le jeu en a une. */
  const clueEnigme = data.enigmes.find((e) => e.textByGroup);
  let customClues: Clues | null = clueEnigme ? loadClues(data) : null;

  /** Appareil d'élève ouvert avec le lien de la partie : réglages et remise à zéro masqués. */
  function isLocked(): boolean {
    return !!readItem(gameKey(data)) && !readItem(teacherKey(data));
  }
  /** Énigme dont le code est donné par l'enseignant (la mélodie), pour le mode d'emploi. */
  const teacherCodeEnigme = data.enigmes.find((e) => /enseignant/i.test(e.prompt));

  function cluesFor(g: number): string[] | undefined {
    return customClues?.[String(g)] ?? clueEnigme?.textByGroup?.[String(g)];
  }

  /** Contenu de la fiche de l'énigme (consigne, image, questions, indices du groupe). */
  function renderContent(e: Enigme): HTMLElement | null {
    if (!e.statement && !e.image && !e.extracts && !e.questions && !e.textByGroup && !e.closing) return null;
    const box = el('div', 'esc__sheet');
    if (e.statement) box.appendChild(el('p', 'esc__statement', e.statement));
    if (e.extracts) {
      const list = document.createElement('div');
      list.className = 'esc__extracts';
      for (const x of e.extracts) {
        const item = document.createElement('div');
        item.className = 'esc__extract';
        const label = document.createElement('span');
        label.className = 'esc__extract-label';
        label.textContent = x.label;
        item.appendChild(label);
        if (x.src) {
          const audio = document.createElement('audio');
          audio.controls = true;
          audio.preload = 'none';
          audio.src = x.src;
          // Un seul extrait à la fois : lancer un extrait met les autres en pause.
          audio.addEventListener('play', () => list.querySelectorAll('audio').forEach((o) => o !== audio && o.pause()));
          item.appendChild(audio);
        } else {
          const soon = document.createElement('span');
          soon.className = 'esc__soon';
          soon.textContent = 'Extrait bientôt disponible';
          item.appendChild(soon);
        }
        list.appendChild(item);
      }
      box.appendChild(list);
    }
    if (e.image) {
      const img = el('img', 'esc__image');
      img.src = e.image;
      img.alt = e.imageAlt ?? '';
      img.loading = 'lazy';
      if (e.imageWidth) img.style.maxWidth = `min(100%, ${e.imageWidth}px)`;
      box.appendChild(img);
    }
    if (e.questions) {
      const list = el('ol', 'esc__questions');
      for (const q of e.questions) {
        const li = el('li', 'esc__question');
        li.appendChild(el('p', 'esc__question-text', q.text));
        const opts = el('p', 'esc__options');
        q.options.forEach(([letter, label], k) => {
          if (k) opts.append(' · ');
          opts.append(el('strong', 'esc__letter', letter), ` : ${label}`);
        });
        li.appendChild(opts);
        list.appendChild(li);
      }
      box.appendChild(list);
    }
    const lines = e.textByGroup ? cluesFor(group) : undefined;
    if (lines) {
      const quote = el('blockquote', 'esc__riddle');
      lines.forEach((line) => quote.appendChild(el('p', '', line)));
      box.appendChild(quote);
    }
    if (e.closing) box.appendChild(el('p', 'esc__closing', e.closing));
    return box;
  }

  function chooseGroup() {
    wrap.replaceChildren();
    const intro = document.createElement('p');
    intro.className = 'esc__intro';
    intro.textContent = 'Choisissez votre groupe pour commencer :';
    const row = document.createElement('div');
    row.className = 'esc__groups';
    for (let g = 1; g <= data.groups; g++) {
      const solved = loadProgress(data, g);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'esc__group';
      btn.innerHTML = `<span class="esc__group-name">Groupe ${g}</span><span class="esc__group-state">${
        solved >= data.enigmes.length ? '🏆 Terminé' : solved > 0 ? `${solved} / ${data.enigmes.length} énigmes` : 'Pas encore commencé'
      }</span>`;
      btn.addEventListener('click', () => {
        group = g;
        render();
      });
      row.appendChild(btn);
    }
    wrap.append(intro, row);
    if (!clueEnigme) return;
    if (isLocked()) {
      wrap.appendChild(el('p', 'esc__custom-note', '🔒 Partie lancée par l’enseignant : les réglages ne peuvent plus être modifiés sur cet appareil.'));
      return;
    }
    if (customClues) {
      wrap.appendChild(el('p', 'esc__custom-note', `✔ Les indices de la dernière énigme ont été adaptés par l’enseignant pour cette partie.`));
    }
    wrap.appendChild(guide());
    const prep = el('button', 'esc__reset esc__prepare', '⚙️ Préparer la partie (enseignant) : adapter les indices de la dernière enveloppe');
    prep.type = 'button';
    prep.addEventListener('click', teacherPanel);
    wrap.appendChild(prep);
  }

  /** Mode d'emploi pour l'enseignant (masqué sur les tablettes verrouillées). */
  function guide(): HTMLElement {
    const box = el('details', 'esc__guide');
    const last = clueEnigme!.number;
    const melody = teacherCodeEnigme
      ? `<li><strong>Pendant la partie</strong> — Chaque groupe choisit son numéro et entre ses réponses : une bonne réponse débloque l’énigme suivante. Pour l’énigme ${teacherCodeEnigme.number} (${teacherCodeEnigme.title.toLowerCase()}), c’est vous qui donnez le code au groupe quand il a réussi (voir votre dossier de réponses).</li>`
      : `<li><strong>Pendant la partie</strong> — Chaque groupe choisit son numéro et entre ses réponses : une bonne réponse débloque l’énigme suivante.</li>`;
    box.innerHTML = `<summary>📖 Mode d’emploi pour l’enseignant</summary>
      <ol>
        <li><strong>Avant la séance</strong> — Cachez dans la salle l’enveloppe finale de chaque groupe (elle contient son mot de passe final), puis ouvrez cette page sur votre ordinateur.</li>
        <li><strong>Régler la partie</strong> — Cliquez sur « Préparer la partie (enseignant) » ci-dessous et adaptez, groupe par groupe, les indices de la dernière énigme (énigme ${last}) à vos cachettes. Un texte laissé tel quel garde les indices d’origine. Cliquez ensuite sur « Enregistrer et créer le lien de la partie ».</li>
        <li><strong>Ouvrir la partie sur les tablettes</strong> — Projetez le code QR (ou envoyez le lien). Chaque groupe le scanne avec sa tablette : la partie s’ouvre avec vos indices et la tablette est verrouillée, les élèves ne peuvent plus modifier les réglages ni effacer la progression.</li>
        ${melody}
        <li><strong>Fin de la partie</strong> — Le mot de passe trouvé dans l’enveloppe mène le groupe à la page de félicitations.</li>
        <li><strong>Nouvelle classe ou autre salle</strong> — Recréez un lien depuis votre ordinateur et faites-le scanner : les tablettes repartent de zéro avec les nouveaux indices.</li>
      </ol>`;
    return box;
  }

  /** Espace enseignant : réécrire les indices de la dernière énigme pour chaque groupe, puis partager la partie. */
  function teacherPanel() {
    if (!clueEnigme) return;
    const e = clueEnigme;
    wrap.replaceChildren();
    const panel = el('div', 'esc__teacher');
    panel.appendChild(el('h4', 'esc__title', `⚙️ Préparer la partie — Énigme ${e.number} : ${e.title}`));
    panel.appendChild(
      el(
        'p',
        'esc__help',
        "Avant de commencer, adaptez les indices qui mènent à la dernière enveloppe selon l’endroit où vous l’avez cachée dans votre salle. Une ligne = une ligne affichée aux élèves. Le mot de passe final de chaque groupe ne change pas : c’est toujours celui de son enveloppe.",
      ),
    );
    const areas: HTMLTextAreaElement[] = [];
    for (let g = 1; g <= data.groups; g++) {
      const field = el('label', 'esc__teacher-field');
      field.appendChild(el('span', 'esc__teacher-label', `Groupe ${g}`));
      const ta = el('textarea', 'esc__teacher-text');
      ta.rows = Math.max(4, (cluesFor(g)?.length ?? 3) + 1);
      ta.value = (cluesFor(g) ?? []).join('\n');
      ta.dataset.group = String(g);
      const orig = el('button', 'esc__reset', 'Remettre le texte d’origine');
      orig.type = 'button';
      orig.addEventListener('click', () => {
        ta.value = (e.textByGroup?.[String(g)] ?? []).join('\n');
      });
      field.append(ta, orig);
      areas.push(ta);
      panel.appendChild(field);
    }

    const actions = el('div', 'esc__teacher-actions');
    const save = el('button', 'btn btn-primary', 'Enregistrer et créer le lien de la partie');
    save.type = 'button';
    const back = el('button', 'btn btn-ghost', 'Retour au choix des groupes');
    back.type = 'button';
    back.addEventListener('click', chooseGroup);
    actions.append(save, back);
    panel.appendChild(actions);
    const result = el('div', 'esc__share');
    panel.appendChild(result);
    wrap.appendChild(panel);

    save.addEventListener('click', async () => {
      const clues: Clues = {};
      let changed = false;
      for (const ta of areas) {
        const g = ta.dataset.group!;
        const lines = ta.value.split('\n').map((l) => l.trim()).filter(Boolean);
        const original = e.textByGroup?.[g] ?? [];
        // Vide ou identique au texte d'origine : rien à transmettre (le texte d'origine s'applique).
        if (!lines.length || lines.join('\n') === original.join('\n')) continue;
        changed = true;
        clues[g] = lines;
      }
      customClues = changed ? clues : null;
      saveClues(data, customClues);
      writeItem(teacherKey(data), '1'); // cet appareil est celui de l'enseignant : jamais verrouillé
      const code = customClues ? await encodeClues(customClues) : 'origine';
      // Identifiant de partie : un nouveau lien fait repartir les tablettes de zéro.
      const partie = Date.now().toString(36);
      writeItem(gameKey(data), partie);
      const link = `${location.origin}${location.pathname}#${HASH_KEY}=${code}&partie=${partie}`;
      await showShare(result, link, !!customClues);
    });
  }

  async function showShare(box: HTMLElement, link: string, custom: boolean) {
    box.replaceChildren();
    box.appendChild(
      el(
        'p',
        'esc__share-done',
        custom
          ? '✔ Indices enregistrés sur cet appareil. Pour les autres appareils, ouvrez ou scannez ce lien :'
          : '✔ Indices d’origine rétablis sur cet appareil. Pour les autres appareils, ouvrez ou scannez ce lien :',
      ),
    );
    const row = el('div', 'esc__share-row');
    const input = el('input', 'esc__share-link');
    input.readOnly = true;
    input.value = link;
    input.addEventListener('focus', () => input.select());
    const copy = el('button', 'btn btn-ghost', 'Copier le lien');
    copy.type = 'button';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(link);
        copy.textContent = 'Lien copié ✔';
      } catch {
        input.select();
        copy.textContent = 'Copiez avec Ctrl/Cmd + C';
      }
    });
    row.append(input, copy);
    box.appendChild(row);
    try {
      const { default: qrcode } = await import('qrcode-generator');
      let qr;
      for (const level of ['M', 'L'] as const) {
        try {
          qr = qrcode(0, level);
          qr.addData(link);
          qr.make();
          break;
        } catch {
          qr = undefined;
        }
      }
      if (qr) {
        const fig = el('figure', 'esc__qr');
        fig.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true });
        fig.appendChild(el('figcaption', '', 'Projetez ce code QR : chaque groupe le scanne pour ouvrir la partie avec ces indices.'));
        box.appendChild(fig);
      }
    } catch {
      /* code QR indisponible : le lien suffit */
    }
    const open = el('a', 'esc__share-open', 'Ouvrir la partie avec ces indices →');
    open.href = link;
    box.appendChild(open);
  }

  function render() {
    wrap.replaceChildren();
    const solved = loadProgress(data, group);

    const head = document.createElement('div');
    head.className = 'esc__head';
    const name = document.createElement('p');
    name.className = 'esc__current';
    name.textContent = `Groupe ${group}`;
    const progress = document.createElement('div');
    progress.className = 'esc__progress';
    progress.setAttribute('role', 'img');
    progress.setAttribute('aria-label', `${solved} énigmes résolues sur ${data.enigmes.length}`);
    data.enigmes.forEach((e, i) => {
      const dot = document.createElement('span');
      dot.className = `esc__dot${i < solved ? ' is-done' : i === solved ? ' is-current' : ''}`;
      dot.textContent = i < solved ? '✓' : String(e.number);
      progress.appendChild(dot);
    });
    const change = document.createElement('button');
    change.type = 'button';
    change.className = 'btn btn-ghost esc__change';
    change.textContent = 'Changer de groupe';
    change.addEventListener('click', chooseGroup);
    head.append(name, progress, change);
    wrap.appendChild(head);

    data.enigmes.forEach((e, i) => {
      const card = document.createElement('section');
      card.className = `esc__enigme${i < solved ? ' is-done' : i === solved ? ' is-current' : ' is-locked'}`;
      const title = document.createElement('h4');
      title.className = 'esc__title';
      title.textContent = `${i < solved ? '🔓' : i === solved ? '🗝️' : '🔒'} Énigme ${e.number} — ${e.title}`;
      card.appendChild(title);

      if (i < solved) {
        const ok = document.createElement('p');
        ok.className = 'esc__solved';
        ok.textContent = 'Résolue !';
        card.appendChild(ok);
      } else if (i === solved) {
        const content = renderContent(e);
        if (content) card.appendChild(content);
        if (e.help) {
          const help = document.createElement('p');
          help.className = 'esc__help';
          help.textContent = e.help;
          card.appendChild(help);
        }
        const form = document.createElement('form');
        form.className = 'esc__form';
        const input = document.createElement('input');
        input.className = 'esc__input';
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.placeholder = e.prompt;
        input.setAttribute('aria-label', `Réponse de l'énigme ${e.number}`);
        if (e.numeric) input.inputMode = 'numeric';
        const submit = document.createElement('button');
        submit.type = 'submit';
        submit.className = 'btn btn-primary';
        submit.textContent = 'Valider';
        const feedback = document.createElement('p');
        feedback.className = 'esc__feedback';
        feedback.setAttribute('aria-live', 'polite');
        form.append(input, submit);
        card.append(form, feedback);

        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          if (!normalize(input.value)) return;
          const expected = e.hashByGroup ? e.hashByGroup[String(group)] : e.hash;
          const ok = (await fingerprint(e.number, input.value)) === expected;
          if (!ok) {
            feedback.textContent = '❌ Ce n’est pas la bonne réponse… Réessayez !';
            card.classList.remove('is-wrong');
            void card.offsetWidth;
            card.classList.add('is-wrong');
            input.select();
            return;
          }
          saveProgress(data, group, i + 1);
          if (i + 1 >= data.enigmes.length) {
            ctx.complete({ correct: data.enigmes.length, total: data.enigmes.length });
            window.location.href = `${data.successUrl}?groupe=${group}`;
            return;
          }
          render();
          wrap.querySelector<HTMLInputElement>('.esc__enigme.is-current .esc__input')?.focus();
        });
        // Ne pas faire défiler la page au premier affichage : seulement après une bonne réponse.
        if (solved > 0) setTimeout(() => card.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
      } else {
        const locked = document.createElement('p');
        locked.className = 'esc__locked';
        locked.textContent = 'Résolvez l’énigme précédente pour la débloquer.';
        card.appendChild(locked);
      }
      wrap.appendChild(card);
    });

    if (solved >= data.enigmes.length) {
      const done = document.createElement('p');
      done.className = 'esc__done';
      done.innerHTML = `🏆 Bravo, vous avez terminé ! <a href="${data.successUrl}?groupe=${group}">Revoir la page de félicitations</a>`;
      wrap.appendChild(done);
    }

    if (isLocked()) return; // tablette d'élève : pas de remise à zéro
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'esc__reset';
    reset.textContent = 'Recommencer à zéro (enseignant)';
    reset.addEventListener('click', () => {
      if (!window.confirm(`Effacer la progression du groupe ${group} sur cet appareil ?`)) return;
      saveProgress(data, group, 0);
      render();
    });
    wrap.appendChild(reset);
  }

  // Partie ouverte avec un lien de l'enseignant : on garde ses indices, puis on nettoie l'adresse.
  // (Aussi quand le lien est ouvert dans un onglet où la page est déjà affichée : seul le « # » change.)
  async function applyLink() {
    const params = new URLSearchParams(location.hash.slice(1));
    const fromLink = params.get(HASH_KEY);
    if (!clueEnigme || !fromLink) return;
    customClues = fromLink === 'origine' ? null : (await decodeClues(fromLink)) ?? customClues;
    saveClues(data, customClues);
    const partie = params.get('partie');
    if (partie && partie !== readItem(gameKey(data))) {
      // Nouvelle partie : la progression de tous les groupes repart de zéro sur cet appareil.
      for (let g = 1; g <= data.groups; g++) saveProgress(data, g, 0);
      writeItem(gameKey(data), partie);
    }
    if (!partie && !readItem(gameKey(data))) writeItem(gameKey(data), 'lien'); // ancien lien sans identifiant : verrouille aussi
    history.replaceState(null, '', location.pathname + location.search);
    chooseGroup();
  }
  window.addEventListener('hashchange', applyLink);

  chooseGroup();
  applyLink();
};
