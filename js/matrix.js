/**
 * Risk matrix: how high an idea could score with the jury (rows, high to low)
 * against how much can go wrong in ten days (columns, low to high). Ideas the
 * explorer's filters hide stay in place but fade, so the picture never jumps.
 */
import { IDEAS, CEILING_LABELS, RISK_LABELS } from './data/index.js';
import { el, svg, ICONS } from './dom.js';

/** Ceiling values that appear as rows, highest first. No idea is rated 1. */
const ROWS = [5, 4, 3, 2];

/** Risk values shown as columns, lowest first. */
const COLUMNS = [1, 2, 3, 4, 5];

/**
 * The cells worth looking at first: a high ceiling with a low risk.
 * @param {number} ceiling
 * @param {number} risk
 */
function isSweetSpot(ceiling, risk) {
  return ceiling >= 4 && risk <= 2;
}

/**
 * Build the matrix.
 * @param {HTMLElement} container
 * @param {{isShortlisted: (id: string) => boolean, onSelect: (id: string, trigger: Element) => void}} ctx
 */
export function createMatrix(container, ctx) {
  /** @type {Map<string, HTMLElement>} */
  const chips = new Map();

  /** One idea as a button inside its cell. */
  function chip(idea) {
    const button = el('button', { type: 'button', class: 'mchip', dataset: { open: idea.id }, onClick: (event) => ctx.onSelect(idea.id, event.currentTarget) }, [
      el('span', { class: 'mchip__rank', text: String(idea.rank) }),
      el('span', { class: 'mchip__name', lang: 'bg', text: idea.name }),
      el('span', { class: 'mchip__star' }, svg(ICONS.star)),
      el('span', { class: 'sr-only mchip__state' }),
    ]);
    chips.set(idea.id, button);
    syncStar(idea.id);
    return button;
  }

  /** Show or hide the star, with matching text for screen readers. */
  function syncStar(id) {
    const button = chips.get(id);
    if (!button) return;
    const starred = ctx.isShortlisted(id);
    button.classList.toggle('is-starred', starred);
    button.querySelector('.mchip__state').textContent = starred ? ', on your shortlist' : '';
  }

  const corner = el('th', { scope: 'col', class: 'matrix__corner' }, [el('span', { text: 'Ceiling' }), el('span', { 'aria-hidden': 'true', text: ' / ' }), el('span', { text: 'risk' })]);
  const head = el('thead', {}, el('tr', {}, [corner, ...COLUMNS.map((risk) => el('th', { scope: 'col', text: `${RISK_LABELS[risk]} risk` }))]));
  const body = el(
    'tbody',
    {},
    ROWS.map((ceiling) =>
      el('tr', {}, [
        el('th', { scope: 'row', text: `${CEILING_LABELS[ceiling]} ceiling` }),
        ...COLUMNS.map((risk) => {
          const ideas = IDEAS.filter((idea) => idea.ceiling === ceiling && idea.risk === risk);
          return el('td', { class: isSweetSpot(ceiling, risk) ? 'is-sweet' : null }, [
            ceiling === 5 && risk === 1 ? el('span', { class: 'hand-note', text: 'sweet spot: high ceiling, low risk' }) : null,
            el('div', { class: 'matrix__cell' }, ideas.map(chip)),
          ]);
        }),
      ]),
    ),
  );
  container.replaceChildren(el('table', { class: 'matrix' }, [el('caption', { class: 'sr-only', text: 'Ideas by jury ceiling (rows) and build risk (columns)' }), head, body]));

  return {
    /**
     * Fade the ideas the filters hide.
     * @param {Set<string>} visibleIds
     */
    update(visibleIds) {
      chips.forEach((button, id) => {
        const hidden = !visibleIds.has(id);
        button.classList.toggle('is-muted', hidden);
        button.title = hidden ? 'Hidden by your filters' : '';
      });
    },
    syncStar,
  };
}
