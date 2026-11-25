/**
 * Idea catalogue: themes, rating words and every school-related idea.
 * Ratings are my estimates from the brainstorm, not measurements.
 */
import { healthIdeas } from './health.js';
import { learningIdeas } from './learning.js';
import { schoolLifeIdeas } from './school-life.js';
import { environmentIdeas } from './environment.js';
import { onlineIdeas } from './online.js';
import { securityIdeas } from './security.js';
import { programmingIdeas } from './programming.js';

/**
 * One project idea as shown on the board.
 * @typedef {Object} Idea
 * @property {string} id        Hash-safe id (ASCII letters, digits, hyphens).
 * @property {string} name      Bulgarian working name.
 * @property {string} theme     Theme id, see THEMES.
 * @property {number} rank      My overall ranking, 1 is the strongest.
 * @property {string} pitch     One-line summary.
 * @property {{level: 'direct'|'indirect', note: string}} school  How it connects to school.
 * @property {number} ceiling   How high it could score with the jury, 1–5.
 * @property {number} risk      How much can go wrong in ten days, 1–5.
 * @property {{level: 'no'|'slightly'|'yes'|'check', note: string}} crowded  Overlap with the 2026 olympiad field.
 * @property {string[]} tech    Main technologies.
 * @property {string} problem   The problem and who it affects.
 * @property {string[]} how     How it works, step by step.
 * @property {string[]} must    Features it must have.
 * @property {string[]} should  Features it should have.
 * @property {string[]} could   Features it could have.
 * @property {string} jury      The moment to show the jury.
 * @property {string} hard      The hardest part.
 * @property {string} proof     How to prove it works.
 * @property {string[]} risks   What could go wrong.
 * @property {string} spike     The one-day test to run first.
 * @property {string[]} basis   Firms, sites or methods it builds on.
 * @property {string} route     Who would use it in real life.
 */

/** Themes used to group and filter the ideas. */
export const THEMES = [
  { id: 'health', name: 'Health and safety' },
  { id: 'learning', name: 'Learning and inclusion' },
  { id: 'school-life', name: 'School life' },
  { id: 'environment', name: 'Environment' },
  { id: 'online', name: 'Online and privacy' },
  { id: 'programming', name: 'Programming classes' },
];

/** Words for the 1–5 jury-ceiling scale; index 0 is unused. */
export const CEILING_LABELS = ['', 'Low', 'Medium', 'Medium–high', 'High', 'Very high'];

/** Words for the 1–5 build-risk scale; index 0 is unused. */
export const RISK_LABELS = ['', 'Low', 'Low–medium', 'Medium', 'Medium–high', 'High'];

/** Words for how crowded a topic was at the 2026 olympiad. */
export const CROWDED_LABELS = { no: 'Not crowded', slightly: 'Slightly crowded', yes: 'Crowded topic', check: 'Check overlap' };

/** All ideas, ordered by my overall ranking. */
export const IDEAS = [
  ...healthIdeas,
  ...learningIdeas,
  ...schoolLifeIdeas,
  ...environmentIdeas,
  ...onlineIdeas,
  ...securityIdeas,
  ...programmingIdeas,
].sort((a, b) => a.rank - b.rank);

/** My current top three, with the reason for each. */
export const TOP_PICKS = [
  { id: 'vizhdam', why: 'Best balance: a clear school use, a strong jury moment and a low build risk.' },
  { id: 'sledyat-li-ni', why: 'Measurable, legal and quick to build. Every school gets its own list of fixes.' },
  { id: 'izhod', why: 'The highest ceiling and the C++ option, if you keep the editor simple.' },
];

/**
 * Find an idea by its id.
 * @param {string} id
 * @returns {Idea|null}
 */
export function findIdea(id) {
  return IDEAS.find((idea) => idea.id === id) ?? null;
}

/**
 * Display name of a theme.
 * @param {string} themeId
 * @returns {string}
 */
export function themeName(themeId) {
  return THEMES.find((theme) => theme.id === themeId)?.name ?? themeId;
}
