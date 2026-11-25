/**
 * The full write-up of one idea, used in the desktop side panel and in the
 * phone dialog. It is laid out as a "sheet": a page with a red margin and the
 * rank circled in the margin, like a marked exercise book.
 */
import { el, svg, ICONS, rankMark, meter } from './dom.js';
import { CEILING_LABELS, RISK_LABELS, CROWDED_LABELS, themeName } from './data/index.js';
import { riskTone } from './logic.js';
import { starButton } from './list.js';

/**
 * A titled block of the sheet.
 * @param {string} title
 * @param {any} content
 * @param {string} [className]
 * @returns {HTMLElement}
 */
function block(title, content, className = '') {
  return el('section', { class: `sheet__block ${className}`.trim() }, [el('h4', { class: 'sheet__h', text: title }), content]);
}

/** Plain bullet list. @param {string[]} items */
function bullets(items) {
  return el('ul', { class: 'bullets' }, items.map((item) => el('li', { text: item })));
}

/**
 * One column of the build plan, drawn as empty notebook check boxes.
 * @param {string} title Must, Should or Could.
 * @param {string[]} items
 * @returns {HTMLElement}
 */
function buildColumn(title, items) {
  return el('div', { class: 'build__col' }, [
    el('p', { class: `build__title build__title--${title.toLowerCase()}`, text: title }),
    el('ul', { class: 'checklist' }, items.map((item) => el('li', { text: item }))),
  ]);
}

/**
 * Key facts as label and value pairs: theme, ratings, school link, overlap, tech.
 * @param {import('./data/index.js').Idea} idea
 * @returns {HTMLElement}
 */
function facts(idea) {
  const pair = (label, value) => el('div', { class: 'facts__item' }, [el('dt', { text: label }), el('dd', {}, value)]);
  const crowded = idea.crowded.note ? `${CROWDED_LABELS[idea.crowded.level]}. ${idea.crowded.note}` : CROWDED_LABELS[idea.crowded.level];
  const school = `${idea.school.level === 'direct' ? 'Direct' : 'Indirect'}. ${idea.school.note}`;
  return el('dl', { class: 'facts' }, [
    pair('Jury ceiling', [meter('ceiling', idea.ceiling, CEILING_LABELS), el('span', { class: 'facts__word', 'aria-hidden': 'true', text: CEILING_LABELS[idea.ceiling] })]),
    pair('Build risk', [meter('risk', idea.risk, RISK_LABELS, riskTone(idea.risk)), el('span', { class: 'facts__word', 'aria-hidden': 'true', text: RISK_LABELS[idea.risk] })]),
    pair('Theme', themeName(idea.theme)),
    pair('School link', school),
    pair('Last year’s field', crowded),
    pair('Main tech', idea.tech.join(', ')),
  ]);
}

/**
 * Previous and next buttons, following the order of the current list.
 * @param {DetailContext} ctx
 * @returns {HTMLElement}
 */
function pager(ctx) {
  const link = (idea, direction) => {
    if (!idea) return el('span');
    const icon = svg(direction === 'prev' ? ICONS.prev : ICONS.next);
    const label = el('span', {}, [el('span', { class: 'sr-only', text: direction === 'prev' ? 'Previous idea: ' : 'Next idea: ' }), el('span', { lang: 'bg', text: idea.name })]);
    return el('button', { type: 'button', class: `pager__btn pager__btn--${direction}`, onClick: () => ctx.onSelect(idea.id) }, direction === 'prev' ? [icon, label] : [label, icon]);
  };
  return el('nav', { class: 'pager', 'aria-label': 'More ideas' }, [link(ctx.prev, 'prev'), link(ctx.next, 'next')]);
}

/**
 * @typedef {Object} DetailContext
 * @property {string} headingId  Id for the idea's heading.
 * @property {(id: string) => boolean} isShortlisted
 * @property {(id: string) => void} onToggle
 * @property {(id: string) => void} onSelect
 * @property {import('./data/index.js').Idea|null} prev
 * @property {import('./data/index.js').Idea|null} next
 */

/**
 * Build the sheet for one idea.
 * @param {import('./data/index.js').Idea} idea
 * @param {DetailContext} ctx
 * @returns {HTMLElement}
 */
export function renderDetail(idea, ctx) {
  const plan = el('div', { class: 'build' }, [
    buildColumn('Must', idea.must),
    buildColumn('Should', idea.should),
    idea.could.length > 0 ? buildColumn('Could', idea.could) : null,
  ]);
  return el('article', { class: 'sheet', 'aria-labelledby': ctx.headingId, dataset: { idea: idea.id } }, [
    el('div', { class: 'sheet__margin' }, rankMark(idea.rank, 'lg')),
    el('div', { class: 'sheet__body' }, [
      el('header', { class: 'sheet__head' }, [
        el('div', { class: 'sheet__titles' }, [
          el('h3', { class: 'sheet__name', id: ctx.headingId, lang: 'bg', tabindex: '-1', text: idea.name }),
          el('p', { class: 'sheet__pitch', text: idea.pitch }),
        ]),
        starButton(idea, ctx.isShortlisted(idea.id), ctx.onToggle, true),
      ]),
      facts(idea),
      block('The problem', el('p', { text: idea.problem })),
      block('How it works', bullets(idea.how)),
      block('What to build', plan),
      block('The jury moment', el('p', { class: 'jury' }, el('mark', { text: idea.jury }))),
      el('div', { class: 'sheet__pair' }, [block('Hardest part', el('p', { text: idea.hard })), block('How to prove it works', el('p', { text: idea.proof }))]),
      block('Risks', bullets(idea.risks)),
      el('aside', { class: 'spike', 'aria-labelledby': `${ctx.headingId}-spike` }, [
        el('h4', { class: 'spike__h', id: `${ctx.headingId}-spike`, text: 'Test this first' }),
        el('p', { text: idea.spike }),
      ]),
      el('div', { class: 'sheet__pair' }, [block('Builds on', bullets(idea.basis)), block('Who would use it', el('p', { text: idea.route }))]),
      pager(ctx),
    ]),
  ]);
}
