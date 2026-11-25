/**
 * The ranked idea list in the explorer: one row per idea with its rank,
 * name, pitch, ratings and a shortlist star, plus the empty state.
 */
import { el, svg, ICONS, rankMark, meter, badge } from './dom.js';
import { CEILING_LABELS, RISK_LABELS, CROWDED_LABELS } from './data/index.js';
import { riskTone } from './logic.js';
import { mascot } from './mascot.js';

/**
 * Star button that adds an idea to the shortlist or removes it.
 * The label stays the same; aria-pressed carries the state.
 * @param {import('./data/index.js').Idea} idea
 * @param {boolean} pressed
 * @param {(id: string) => void} onToggle
 * @param {boolean} [withText] Show the word "Shortlist" beside the star.
 * @returns {HTMLElement}
 */
export function starButton(idea, pressed, onToggle, withText = false) {
  return el(
    'button',
    {
      type: 'button',
      class: withText ? 'star star--text' : 'star',
      'aria-pressed': String(pressed),
      'aria-label': withText ? null : `Shortlist ${idea.name}`,
      dataset: { star: idea.id },
      onClick: () => onToggle(idea.id),
    },
    [svg(ICONS.star), withText ? el('span', { text: 'Shortlist' }) : null],
  );
}

/**
 * Badges for things that should catch the eye: crowded topics and an
 * indirect link to school. Ideas with neither get no badge.
 * @param {import('./data/index.js').Idea} idea
 * @returns {HTMLElement[]}
 */
function rowBadges(idea) {
  const badges = [];
  if (idea.crowded.level !== 'no') {
    badges.push(badge(CROWDED_LABELS[idea.crowded.level], idea.crowded.level === 'yes' ? 'bad' : 'warn'));
  }
  if (idea.school.level === 'indirect') badges.push(badge('Indirect school link'));
  return badges;
}

/**
 * One row: a button that opens the idea, and its star.
 * @param {import('./data/index.js').Idea} idea
 * @param {ListContext} ctx
 * @returns {HTMLElement}
 */
function ideaRow(idea, ctx) {
  const current = idea.id === ctx.selectedId;
  return el('li', { class: 'idea-row' }, [
    el(
      'button',
      {
        type: 'button',
        class: 'idea-row__main',
        'aria-current': current ? 'true' : 'false',
        dataset: { open: idea.id },
        onClick: (event) => ctx.onSelect(idea.id, event.currentTarget),
      },
      [
        rankMark(idea.rank),
        el('span', { class: 'idea-row__text' }, [
          el('span', { class: 'idea-row__name', lang: 'bg', text: idea.name }),
          el('span', { class: 'idea-row__pitch', text: idea.pitch }),
          el('span', { class: 'idea-row__meta' }, [
            meter('ceiling', idea.ceiling, CEILING_LABELS),
            meter('risk', idea.risk, RISK_LABELS, riskTone(idea.risk)),
            ...rowBadges(idea),
          ]),
        ]),
      ],
    ),
    starButton(idea, ctx.isShortlisted(idea.id), ctx.onToggle),
  ]);
}

/**
 * Shown when no idea passes the filters: the sleepy mascot and a way out.
 * @param {() => void} onClear
 * @returns {HTMLElement}
 */
function emptyState(onClear) {
  return el('div', { class: 'empty' }, [
    el('div', { class: 'empty__mascot' }, mascot('sleepy')),
    el('div', {}, [
      el('p', { class: 'empty__title', text: 'No idea matches these filters.' }),
      el('p', { class: 'empty__text', text: 'Clear them to see all 19 again, or loosen one at a time.' }),
      el('button', { type: 'button', class: 'btn btn--secondary', text: 'Clear filters', onClick: onClear }),
    ]),
  ]);
}

/**
 * @typedef {Object} ListContext
 * @property {string} selectedId
 * @property {(id: string) => boolean} isShortlisted
 * @property {(id: string, trigger?: Element) => void} onSelect
 * @property {(id: string) => void} onToggle
 * @property {() => void} onClear
 */

/**
 * Render the list, or the empty state, into the container.
 * @param {HTMLElement} container
 * @param {import('./data/index.js').Idea[]} ideas Already filtered and sorted.
 * @param {ListContext} ctx
 */
export function renderList(container, ideas, ctx) {
  if (ideas.length === 0) {
    container.replaceChildren(emptyState(ctx.onClear));
    return;
  }
  container.replaceChildren(el('ul', { class: 'idea-list' }, ideas.map((idea) => ideaRow(idea, ctx))));
}

/**
 * Move the "current" marker to another row without re-rendering the list.
 * @param {HTMLElement} container
 * @param {string} id
 */
export function markCurrent(container, id) {
  container.querySelectorAll('[data-open]').forEach((button) => {
    button.setAttribute('aria-current', button.getAttribute('data-open') === id ? 'true' : 'false');
  });
}
