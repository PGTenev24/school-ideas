// Checks the board's data and pure logic in Node, without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDEAS, THEMES, TOP_PICKS, findIdea } from '../js/data/index.js';
import { TIMELINE, TIMELINE_RANGE } from '../js/data/rules.js';
import {
  DEFAULT_FILTERS, filterIdeas, sortIdeas, matchesQuery, timeUntil, describeTimeLeft,
  shortTimeLeft, dayStatus, daysBetween, localIsoDate, riskTone,
} from '../js/logic.js';

const none = new Set();
const filters = (overrides) => ({ ...DEFAULT_FILTERS, themes: [], ...overrides });
const ids = (list) => list.map((idea) => idea.id);

// Data integrity: every idea is complete and usable in the page hash.
test('19 ideas with unique ids and ranks 1–19', () => {
  assert.equal(IDEAS.length, 19);
  assert.equal(new Set(ids(IDEAS)).size, 19);
  assert.deepEqual(IDEAS.map((idea) => idea.rank), Array.from({ length: 19 }, (_, i) => i + 1));
});

test('every idea has valid, non-empty fields', () => {
  const themeIds = new Set(THEMES.map((theme) => theme.id));
  for (const idea of IDEAS) {
    assert.match(idea.id, /^[a-z0-9-]+$/, idea.id);
    assert.ok(themeIds.has(idea.theme), `${idea.id} theme`);
    assert.ok(idea.ceiling >= 1 && idea.ceiling <= 5, `${idea.id} ceiling`);
    assert.ok(idea.risk >= 1 && idea.risk <= 5, `${idea.id} risk`);
    assert.ok(['no', 'slightly', 'yes', 'check'].includes(idea.crowded.level), `${idea.id} crowded`);
    for (const key of ['name', 'pitch', 'problem', 'jury', 'hard', 'proof', 'spike', 'route']) assert.ok(idea[key].length > 0, `${idea.id}.${key}`);
    for (const key of ['how', 'must', 'should', 'risks', 'basis', 'tech']) assert.ok(idea[key].length > 0, `${idea.id}.${key}`);
  }
  for (const pick of TOP_PICKS) assert.ok(findIdea(pick.id), pick.id);
});

// Filters and sorting.
test('filters by theme, risk, school link, crowding and shortlist', () => {
  assert.equal(filterIdeas(IDEAS, filters({}), none).length, 19);
  assert.deepEqual(ids(filterIdeas(IDEAS, filters({ themes: ['online'] }), none)).sort(), ['kakvo-kazva-ii', 'plik', 'shtit', 'sledyat-li-ni']);
  assert.equal(filterIdeas(IDEAS, filters({ maxRisk: 2 }), none).length, 10);
  assert.equal(filterIdeas(IDEAS, filters({ directOnly: true }), none).length, 17);
  assert.equal(filterIdeas(IDEAS, filters({ hideCrowded: true }), none).length, 17);
  assert.deepEqual(ids(filterIdeas(IDEAS, filters({ shortlistOnly: true }), new Set(['izhod']))), ['izhod']);
});

test('search matches every word, in Latin or Cyrillic, ignoring case', () => {
  assert.ok(matchesQuery(findIdea('vizhdam'), 'ВИЖДАМ'));
  assert.ok(matchesQuery(findIdea('izhod'), 'c++ browser'));
  assert.ok(!matchesQuery(findIdea('izhod'), 'c++ dyslexia'));
  assert.ok(ids(filterIdeas(IDEAS, filters({ query: 'c++' }), none)).includes('bliznatsi'));
});

test('sorting by ceiling, risk and name', () => {
  assert.equal(sortIdeas(IDEAS, 'ceiling')[0].id, 'izhod');
  assert.equal(sortIdeas(IDEAS, 'risk')[0].id, 'chuy-me');
  assert.equal(sortIdeas(IDEAS, 'unknown')[0].id, 'vizhdam');
  assert.equal(sortIdeas(IDEAS, 'name')[0].name, 'Барометър');
});

// Countdown and timeline.
test('countdown to the registration deadline', () => {
  const deadline = Date.parse('2026-11-29T23:59:00+02:00');
  const parts = timeUntil(Date.parse('2026-11-25T21:54:00+02:00'), deadline);
  assert.deepEqual([parts.days, parts.hours, parts.minutes], [4, 2, 5]);
  assert.equal(describeTimeLeft(parts), '4 days 2 hours');
  assert.equal(shortTimeLeft(parts), '4 days left');
  assert.equal(describeTimeLeft(timeUntil(deadline - 61_000, deadline)), '1 minute');
  assert.equal(timeUntil(deadline, deadline), null);
  assert.equal(shortTimeLeft(null), 'registration closed');
});

test('timeline days and statuses', () => {
  const days = daysBetween(TIMELINE_RANGE.first, TIMELINE_RANGE.last);
  assert.equal(days.length, 12);
  for (const event of TIMELINE) assert.ok(days.includes(event.start) && (!event.end || days.includes(event.end)), event.label);
  assert.equal(dayStatus('2026-11-30', '2026-12-02', '2026-12-01'), 'today');
  assert.equal(dayStatus('2026-11-25', undefined, '2026-11-26'), 'past');
  assert.equal(localIsoDate(new Date(2026, 10, 5)), '2026-11-05');
  assert.deepEqual([1, 2, 3, 4, 5].map(riskTone), ['good', 'good', 'warn', 'bad', 'bad']);
});
