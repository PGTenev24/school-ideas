/**
 * Sections filled from data: the top three, the scoring bar, the timeline,
 * the rules and the registration countdown.
 */
import { TOP_PICKS, findIdea, CEILING_LABELS, RISK_LABELS } from './data/index.js';
import { SCORING, TIMELINE, TIMELINE_RANGE, FAQ, REGISTRATION_DEADLINE } from './data/rules.js';
import { el, rankMark, meter } from './dom.js';
import { riskTone, timeUntil, describeTimeLeft, shortTimeLeft, localIsoDate, dayStatus, daysBetween } from './logic.js';
import { setPose } from './mascot.js';

/** How often the countdown refreshes. Minutes are its smallest unit. */
const COUNTDOWN_TICK_MS = 30_000;

/** Below this many hours the countdown mascot starts to worry. */
const WORRY_HOURS = 48;

/**
 * Report-card table of my top three, shown under the hero.
 * @param {HTMLElement} container
 * @param {(id: string, trigger: Element) => void} onSelect
 */
export function renderTopPicks(container, onSelect) {
  const rows = TOP_PICKS.map(({ id, why }) => {
    const idea = findIdea(id);
    return el('tr', {}, [
      el('td', { class: 'report__rank' }, rankMark(idea.rank)),
      el('th', { scope: 'row', class: 'report__idea' }, [
        el('button', { type: 'button', class: 'report__name', lang: 'bg', text: idea.name, onClick: (event) => onSelect(idea.id, event.currentTarget) }),
        el('span', { class: 'report__pitch', text: idea.pitch }),
      ]),
      el('td', { class: 'report__why', text: why }),
      el('td', { class: 'report__meters' }, [meter('ceiling', idea.ceiling, CEILING_LABELS), meter('risk', idea.risk, RISK_LABELS, riskTone(idea.risk))]),
    ]);
  });
  const head = el('tr', {}, [
    el('th', { scope: 'col' }, el('span', { class: 'sr-only', text: 'Rank' })),
    el('th', { scope: 'col', text: 'Idea' }),
    el('th', { scope: 'col', text: 'Why it’s up here' }),
    el('th', { scope: 'col', text: 'Ratings' }),
  ]);
  container.replaceChildren(el('table', { class: 'report__table' }, [el('thead', {}, head), el('tbody', {}, rows)]));
}

/**
 * The four scoring parts as a bar drawn to scale, and what earns each part.
 * @param {HTMLElement} bar
 * @param {HTMLElement} grid
 */
export function renderScoring(bar, grid) {
  const total = SCORING.reduce((sum, part) => sum + part.points, 0);
  bar.setAttribute('aria-label', `Scoring out of ${total}: ${SCORING.map((part) => `${part.name} ${part.points}`).join(', ')}.`);
  bar.replaceChildren(
    ...SCORING.map((part, index) => {
      const segment = el('span', { class: `scorebar__seg scorebar__seg--${index + 1}` }, [
        el('span', { class: 'scorebar__name', text: part.name }),
        el('span', { class: 'scorebar__pts', text: String(part.points) }),
      ]);
      // Width in proportion to the points, so the bar is drawn to scale.
      segment.style.flex = `${part.points} 1 0`;
      return segment;
    }),
  );
  grid.replaceChildren(
    ...SCORING.map((part, index) =>
      el('div', { class: 'score' }, [
        el('h3', { class: 'score__title' }, [
          el('span', { class: `score__key score__key--${index + 1}`, 'aria-hidden': 'true' }),
          el('span', { text: part.name }),
          el('span', { class: 'score__pts', text: `${part.points} points` }),
        ]),
        el('ul', { class: 'bullets' }, part.items.map((item) => el('li', { text: item }))),
      ]),
    ),
  );
}

/**
 * Short weekday and date, e.g. "Wed 25 Nov".
 * @param {string} iso YYYY-MM-DD
 */
function dayLabel(iso) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/**
 * Timeline from today to the results. Wide screens get one column per day,
 * with official dates on the top row and the plan below; phones get a list.
 * @param {HTMLElement} container
 * @param {Date} [now]
 */
export function renderTimeline(container, now = new Date()) {
  const today = localIsoDate(now);
  const days = daysBetween(TIMELINE_RANGE.first, TIMELINE_RANGE.last);
  const header = days.map((iso) => {
    const status = dayStatus(iso, undefined, today);
    return el('div', { class: `tl-day is-${status}` }, [el('span', { text: dayLabel(iso) }), status === 'today' ? el('span', { class: 'tl-day__today', text: 'Today' }) : null]);
  });
  const items = TIMELINE.map((event) => {
    const status = dayStatus(event.start, event.end, today);
    const date = event.end ? `${dayLabel(event.start)} to ${dayLabel(event.end)}` : dayLabel(event.start);
    const item = el('li', { class: `tl-item tl-item--${event.kind} is-${status}` }, [
      el('span', { class: 'tl-item__date', text: date }),
      el('span', { class: 'tl-item__label', text: event.label }),
      event.kind === 'official' ? el('span', { class: 'sr-only', text: ' (official date)' }) : null,
    ]);
    // Place the item under its day columns (grid lines are 1-based).
    item.style.setProperty('--col-start', String(days.indexOf(event.start) + 1));
    item.style.setProperty('--col-end', String(days.indexOf(event.end ?? event.start) + 2));
    return item;
  });
  container.replaceChildren(el('div', { class: 'tl-days', 'aria-hidden': 'true' }, header), el('ol', { class: 'tl-items' }, items));
}

/**
 * The rules as questions, each opening to its answer.
 * @param {HTMLElement} container
 */
export function renderFaq(container) {
  container.replaceChildren(
    ...FAQ.map((item) =>
      el('details', { class: 'faq__item' }, [
        el('summary', { class: 'faq__q' }, el('span', { text: item.q })),
        el('div', { class: 'faq__a' }, item.a.map((paragraph) => el('p', { text: paragraph }))),
      ]),
    ),
  );
}

/**
 * Keep the countdown, the hero's margin note and the countdown mascot current.
 * @param {{big: HTMLElement, note: HTMLElement, mascotBox: HTMLElement}} targets
 */
export function startCountdown({ big, note, mascotBox }) {
  const deadline = Date.parse(REGISTRATION_DEADLINE);
  let pose = '';
  const tick = () => {
    const parts = timeUntil(Date.now(), deadline);
    big.textContent = describeTimeLeft(parts);
    note.textContent = shortTimeLeft(parts);
    const nextPose = parts && parts.totalHours < WORRY_HOURS ? 'worried' : 'point';
    if (nextPose !== pose) {
      pose = nextPose;
      setPose(mascotBox, pose);
    }
  };
  tick();
  window.setInterval(tick, COUNTDOWN_TICK_MS);
}
