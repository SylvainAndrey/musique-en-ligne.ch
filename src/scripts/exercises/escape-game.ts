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

export const renderEscapeGame: EngineRenderer = (container, rawData, ctx) => {
  const data = rawData as unknown as EscapeData;
  const wrap = document.createElement('div');
  wrap.className = 'esc';
  container.appendChild(wrap);

  let group = 0;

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
    const lines = e.textByGroup?.[String(group)];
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

  chooseGroup();
};
