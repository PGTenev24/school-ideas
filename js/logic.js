/**
 * Pure helpers for filtering, sorting, the countdown and the timeline.
 * Nothing here touches the DOM, so every function can be tested in Node.
 */

/** Filter state that shows every idea in ranking order. */
export const DEFAULT_FILTERS = Object.freeze({
  query: '',
  themes: Object.freeze([]),
  directOnly: false,
  maxRisk: 0,
  hideCrowded: false,
  shortlistOnly: false,
  sort: 'rank',
});

/**
 * Lower-case and trim text so searches ignore case, in Bulgarian and English.
 * @param {string} text
 * @returns {string}
 */
export function normalize(text) {
  return text.normalize('NFC').toLocaleLowerCase('bg').trim();
}

/**
 * The text a search is matched against: name, pitch, problem, method and tech.
 * @param {import('./data/index.js').Idea} idea
 * @returns {string}
 */
export function searchTextOf(idea) {
  return normalize([idea.name, idea.pitch, idea.problem, ...idea.how, ...idea.tech, ...idea.basis].join(' '));
}

/**
 * True when every word of the query appears somewhere in the idea's text.
 * Word-by-word matching lets "crypto school" find ideas mentioning both.
 * @param {import('./data/index.js').Idea} idea
 * @param {string} query
 * @returns {boolean}
 */
export function matchesQuery(idea, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = searchTextOf(idea);
  return words.every((word) => text.includes(word));
}

/**
 * Keep the ideas that pass every active filter.
 * @param {import('./data/index.js').Idea[]} ideas
 * @param {{query: string, themes: Iterable<string>, directOnly: boolean, maxRisk: number, hideCrowded: boolean, shortlistOnly: boolean}} filters
 * @param {Set<string>} shortlist Ids the viewer has starred.
 * @returns {import('./data/index.js').Idea[]}
 */
export function filterIdeas(ideas, filters, shortlist) {
  const themes = new Set(filters.themes);
  return ideas.filter((idea) => {
    if (themes.size > 0 && !themes.has(idea.theme)) return false;
    if (filters.directOnly && idea.school.level !== 'direct') return false;
    if (filters.maxRisk > 0 && idea.risk > filters.maxRisk) return false;
    if (filters.hideCrowded && idea.crowded.level === 'yes') return false;
    if (filters.shortlistOnly && !shortlist.has(idea.id)) return false;
    return matchesQuery(idea, filters.query);
  });
}

/** Comparators for each sort option; ties fall back to my ranking. */
const COMPARATORS = {
  rank: (a, b) => a.rank - b.rank,
  ceiling: (a, b) => b.ceiling - a.ceiling || a.rank - b.rank,
  risk: (a, b) => a.risk - b.risk || a.rank - b.rank,
  name: (a, b) => a.name.localeCompare(b.name, 'bg'),
};

/**
 * Return a sorted copy of the ideas. Unknown keys sort by ranking.
 * @param {import('./data/index.js').Idea[]} ideas
 * @param {string} sortKey One of rank, ceiling, risk or name.
 * @returns {import('./data/index.js').Idea[]}
 */
export function sortIdeas(ideas, sortKey) {
  const compare = COMPARATORS[sortKey] ?? COMPARATORS.rank;
  return [...ideas].sort(compare);
}

/**
 * Colour tone for a build-risk value: low risk is good, high risk is bad.
 * @param {number} risk 1–5
 * @returns {'good'|'warn'|'bad'}
 */
export function riskTone(risk) {
  if (risk <= 2) return 'good';
  if (risk === 3) return 'warn';
  return 'bad';
}

/**
 * Split the time until a deadline into whole days, hours and minutes.
 * @param {number} nowMs
 * @param {number} deadlineMs
 * @returns {{days: number, hours: number, minutes: number, totalHours: number}|null} null once the deadline has passed.
 */
export function timeUntil(nowMs, deadlineMs) {
  const diff = deadlineMs - nowMs;
  if (diff <= 0) return null;
  const totalMinutes = Math.floor(diff / 60000);
  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
    totalHours: totalMinutes / 60,
  };
}

/**
 * Count with the right English noun: "1 day", "3 days".
 * @param {number} count
 * @param {string} noun Singular noun.
 * @returns {string}
 */
export function plural(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

/**
 * The remaining time as a short margin note, e.g. "4 days left".
 * @param {{days: number, hours: number, minutes: number}|null} parts
 * @returns {string}
 */
export function shortTimeLeft(parts) {
  if (!parts) return 'registration closed';
  if (parts.days > 0) return `${plural(parts.days, 'day')} left`;
  if (parts.hours > 0) return `${plural(parts.hours, 'hour')} left`;
  return `${plural(parts.minutes, 'minute')} left`;
}

/**
 * Describe the remaining time with its two largest units, e.g. "4 days 2 hours".
 * @param {{days: number, hours: number, minutes: number}|null} parts
 * @returns {string}
 */
export function describeTimeLeft(parts) {
  if (!parts) return 'Registration has closed';
  if (parts.days > 0) return `${plural(parts.days, 'day')} ${plural(parts.hours, 'hour')}`;
  if (parts.hours > 0) return `${plural(parts.hours, 'hour')} ${plural(parts.minutes, 'minute')}`;
  return plural(parts.minutes, 'minute');
}

/**
 * Local calendar date as YYYY-MM-DD, so dates compare as plain strings.
 * @param {Date} date
 * @returns {string}
 */
export function localIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Where a day or a range of days sits relative to today.
 * @param {string} start YYYY-MM-DD
 * @param {string|undefined} end YYYY-MM-DD, for ranges
 * @param {string} today YYYY-MM-DD
 * @returns {'past'|'today'|'future'}
 */
export function dayStatus(start, end, today) {
  const last = end ?? start;
  if (last < today) return 'past';
  if (start > today) return 'future';
  return 'today';
}

/**
 * Every day from first to last inclusive, as YYYY-MM-DD strings.
 * Uses UTC noon so daylight-saving changes can't skip or repeat a day.
 * @param {string} first
 * @param {string} last
 * @returns {string[]}
 */
export function daysBetween(first, last) {
  const days = [];
  const cursor = new Date(`${first}T12:00:00Z`);
  const end = new Date(`${last}T12:00:00Z`);
  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}
