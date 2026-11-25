/**
 * Entry point: creates the store and wires every part of the page together.
 */
import { IDEAS, TOP_PICKS, findIdea } from './data/index.js';
import { createStore } from './store.js';
import { createExplorer } from './explorer.js';
import { createMatrix } from './matrix.js';
import { renderCompare } from './compare.js';
import { renderTopPicks, renderScoring, renderTimeline, renderFaq, startCountdown } from './sections.js';
import { initChrome, createToast, goToSection } from './chrome.js';
import { setPose } from './mascot.js';

/** Build the page. */
function start() {
  const byId = (id) => document.getElementById(id);
  const store = createStore(new Set(IDEAS.map((idea) => idea.id)));
  const toast = createToast(byId('toast'));
  initChrome(store);

  /** Star or unstar one idea and say what happened. */
  const toggle = (id) => {
    const added = store.toggleShortlist(id);
    const name = findIdea(id)?.name ?? id;
    toast.show(added ? `Added ${name} to your shortlist` : `Removed ${name} from your shortlist`, added ? 'cheer' : 'think');
  };

  /** Star my top two in one go, leaving any existing stars alone. */
  const starTopTwo = () => {
    const missing = TOP_PICKS.slice(0, 2).filter(({ id }) => !store.isShortlisted(id));
    missing.forEach(({ id }) => store.toggleShortlist(id));
    const names = missing.map(({ id }) => findIdea(id)?.name).join(' and ');
    if (names) toast.show(`Added ${names} to your shortlist`);
  };

  let matrix = null;
  const explorer = createExplorer({ store, onToggle: toggle, onVisibleChange: (ids) => matrix?.update(ids) });
  const openIdea = (id, trigger) => explorer.select(id, { trigger, reveal: true });
  matrix = createMatrix(byId('matrix-grid'), { isShortlisted: (id) => store.isShortlisted(id), onSelect: openIdea });

  /** Redraw the comparison table from the shortlist. */
  const drawCompare = () => renderCompare(byId('compare-box'), store.shortlist, { onSelect: openIdea, onToggle: toggle, onStarTopTwo: starTopTwo });

  /** Show the shortlist size in the header link. */
  const updateCount = () => {
    const count = store.shortlist.size;
    byId('shortlist-count').textContent = String(count);
    byId('shortlist-link').setAttribute('aria-label', `Shortlist, ${count} ${count === 1 ? 'idea' : 'ideas'}. Go to the comparison`);
  };

  // Every star on the page follows the store, without redrawing whole lists.
  store.subscribe((change) => {
    if (change.type !== 'shortlist') return;
    const pressed = String(store.isShortlisted(change.id));
    document.querySelectorAll(`[data-star="${change.id}"]`).forEach((button) => button.setAttribute('aria-pressed', pressed));
    matrix.syncStar(change.id);
    explorer.onShortlistChange();
    drawCompare();
    updateCount();
  });

  renderTopPicks(byId('top-picks'), openIdea);
  renderScoring(byId('scorebar'), byId('score-grid'));
  renderTimeline(byId('timeline-grid'));
  renderFaq(byId('faq'));
  setPose(byId('hero-mascot'), 'wave');
  setPose(byId('cta-mascot'), 'point');
  startCountdown({ big: byId('countdown'), note: byId('hero-days'), mascotBox: byId('countdown-mascot') });
  explorer.start();
  matrix.update(explorer.visibleIds());
  drawCompare();
  updateCount();

  // A link to a section (not an idea) needs a second jump once the content above it exists.
  const hash = window.location.hash;
  if (hash.length > 1 && !findIdea(hash.slice(1)) && document.getElementById(hash.slice(1))) goToSection(hash);
}

start();
