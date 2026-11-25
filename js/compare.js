/**
 * Side-by-side comparison of the shortlist. With fewer than two stars it
 * shows how to fill it, plus a shortcut that stars my top two.
 */
import { CEILING_LABELS, RISK_LABELS, CROWDED_LABELS, TOP_PICKS, findIdea } from './data/index.js';
import { el, svg, ICONS, meter } from './dom.js';
import { riskTone } from './logic.js';
import { mascot } from './mascot.js';

/** Comparison rows: a label and how to show each idea's value. */
const ROWS = [
  ['Pitch', (idea) => idea.pitch],
  ['Jury ceiling', (idea) => [meter('ceiling', idea.ceiling, CEILING_LABELS), el('span', { 'aria-hidden': 'true', text: ` ${CEILING_LABELS[idea.ceiling]}` })]],
  ['Build risk', (idea) => [meter('risk', idea.risk, RISK_LABELS, riskTone(idea.risk)), el('span', { 'aria-hidden': 'true', text: ` ${RISK_LABELS[idea.risk]}` })]],
  ['School link', (idea) => `${idea.school.level === 'direct' ? 'Direct' : 'Indirect'}. ${idea.school.note}`],
  ['Last year’s field', (idea) => CROWDED_LABELS[idea.crowded.level]],
  ['The jury moment', (idea) => idea.jury],
  ['Hardest part', (idea) => idea.hard],
  ['Test this first', (idea) => idea.spike],
  ['Main tech', (idea) => idea.tech.join(', ')],
];

/**
 * @typedef {Object} CompareContext
 * @property {(id: string, trigger: Element) => void} onSelect
 * @property {(id: string) => void} onToggle
 * @property {() => void} onStarTopTwo
 */

/**
 * Shown until two ideas are starred.
 * @param {import('./data/index.js').Idea[]} ideas The zero or one starred idea.
 * @param {CompareContext} ctx
 */
function emptyState(ideas, ctx) {
  const [first, second] = TOP_PICKS.map(({ id }) => findIdea(id)?.name);
  // Some names end in "!" or "?", so the name never ends the sentence.
  const title = ideas.length === 1 ? `${ideas[0].name} is starred. Star one more to compare them.` : 'Star two or more ideas and they line up here, side by side.';
  return el('div', { class: 'compare-empty' }, [
    el('div', { class: 'compare-empty__mascot' }, mascot('think')),
    el('div', { class: 'compare-empty__copy' }, [
      el('p', { class: 'compare-empty__title', text: title }),
      el('p', { class: 'compare-empty__text', text: 'Stars are saved in this browser only.' }),
      el('button', { type: 'button', class: 'btn btn--secondary', text: `Star ${first} and ${second}`, onClick: ctx.onStarTopTwo }),
    ]),
  ]);
}

/**
 * Header cell for one idea: its name opens the write-up, the cross removes the star.
 * @param {import('./data/index.js').Idea} idea
 * @param {CompareContext} ctx
 */
function ideaHeader(idea, ctx) {
  return el('th', { scope: 'col' }, [
    el('div', { class: 'compare__head' }, [
      el('button', { type: 'button', class: 'compare__name', lang: 'bg', text: idea.name, onClick: (event) => ctx.onSelect(idea.id, event.currentTarget) }),
      el('button', { type: 'button', class: 'icon-btn compare__remove', 'aria-label': `Remove ${idea.name} from the shortlist`, onClick: () => ctx.onToggle(idea.id) }, svg(ICONS.close)),
    ]),
  ]);
}

/**
 * Render the comparison for the starred ids.
 * @param {HTMLElement} container
 * @param {Iterable<string>} ids Starred ids.
 * @param {CompareContext} ctx
 */
export function renderCompare(container, ids, ctx) {
  const ideas = [...ids].map(findIdea).filter(Boolean).sort((a, b) => a.rank - b.rank);
  if (ideas.length < 2) {
    container.replaceChildren(emptyState(ideas, ctx));
    return;
  }
  const head = el('thead', {}, el('tr', {}, [el('td', { class: 'compare__corner' }), ...ideas.map((idea) => ideaHeader(idea, ctx))]));
  const body = el(
    'tbody',
    {},
    ROWS.map(([label, value]) => el('tr', {}, [el('th', { scope: 'row', text: label }), ...ideas.map((idea) => el('td', {}, value(idea)))])),
  );
  container.replaceChildren(
    el('div', { class: 'compare__scroll', tabindex: '0', role: 'region', 'aria-label': 'Shortlist comparison, scrolls sideways' }, [
      el('table', { class: 'compare' }, [el('caption', { class: 'sr-only', text: 'Your shortlist side by side' }), head, body]),
    ]),
  );
}
