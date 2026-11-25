/**
 * Explorer: the filters, the ranked list and the full write-up of the chosen
 * idea. Wide screens show the write-up beside the list; phones open it in a
 * full-screen dialog. The chosen idea's id goes into the page hash, so a
 * shared link opens the same idea.
 */
import { IDEAS, THEMES, findIdea } from './data/index.js';
import { DEFAULT_FILTERS, filterIdeas, sortIdeas } from './logic.js';
import { renderList, markCurrent } from './list.js';
import { renderDetail } from './detail.js';
import { el, motionAllowed } from './dom.js';

/** Width at which the write-up sits beside the list instead of in a dialog. */
const WIDE = window.matchMedia('(min-width: 1024px)');

/** Find the elements the explorer drives. */
function getDom() {
  const byId = (id) => document.getElementById(id);
  return {
    section: byId('ideas'),
    form: byId('filters'),
    list: byId('idea-list'),
    panel: byId('idea-panel'),
    dialog: /** @type {HTMLDialogElement} */ (byId('idea-dialog')),
    dialogBody: byId('idea-dialog-body'),
    dialogClose: byId('idea-dialog-close'),
    search: /** @type {HTMLInputElement} */ (byId('search')),
    themeChips: byId('theme-chips'),
    directOnly: /** @type {HTMLInputElement} */ (byId('direct-only')),
    hideCrowded: /** @type {HTMLInputElement} */ (byId('hide-crowded')),
    shortlistOnly: /** @type {HTMLInputElement} */ (byId('shortlist-only')),
    riskInputs: /** @type {NodeListOf<HTMLInputElement>} */ (document.querySelectorAll('input[name="max-risk"]')),
    sort: /** @type {HTMLSelectElement} */ (byId('sort')),
    clear: byId('clear-filters'),
    count: byId('result-count'),
  };
}

/**
 * Theme chips with idea counts. The first chip, "All themes", clears the theme filter.
 * @param {HTMLElement} container
 * @param {(themeId: string) => void} onPick
 */
function buildThemeChips(container, onPick) {
  const chip = (id, label, count) =>
    el('button', { type: 'button', class: 'chip', 'aria-pressed': id === '' ? 'true' : 'false', dataset: { filterTheme: id }, onClick: () => onPick(id) }, [
      el('span', { text: label }),
      el('span', { class: 'chip__count', text: String(count) }),
    ]);
  const themeChips = THEMES.map((theme) => chip(theme.id, theme.name, IDEAS.filter((idea) => idea.theme === theme.id).length));
  container.replaceChildren(chip('', 'All themes', IDEAS.length), ...themeChips);
}

/**
 * Create the explorer.
 * @param {{store: ReturnType<typeof import('./store.js').createStore>, onToggle: (id: string) => void, onVisibleChange: (ids: Set<string>) => void}} options
 */
export function createExplorer({ store, onToggle, onVisibleChange }) {
  const dom = getDom();
  const filters = { ...DEFAULT_FILTERS, themes: new Set() };
  let selectedId = IDEAS[0].id;
  let visible = IDEAS;
  /** @type {HTMLElement|null} Element to refocus when the phone dialog closes. */
  let returnFocusTo = null;

  /** Pull the current values out of the form controls. */
  function readControls() {
    filters.query = dom.search.value;
    filters.directOnly = dom.directOnly.checked;
    filters.hideCrowded = dom.hideCrowded.checked;
    filters.shortlistOnly = dom.shortlistOnly.checked;
    const risk = [...dom.riskInputs].find((input) => input.checked);
    filters.maxRisk = risk ? Number(risk.value) : 0;
    filters.sort = dom.sort.value;
  }

  /** True when anything differs from the default view. */
  function hasActiveFilters() {
    const { query, themes, directOnly, hideCrowded, shortlistOnly, maxRisk, sort } = filters;
    return query.trim() !== '' || themes.size > 0 || directOnly || hideCrowded || shortlistOnly || maxRisk > 0 || sort !== 'rank';
  }

  /** Show which theme chips are on. */
  function syncThemeChips() {
    dom.themeChips.querySelectorAll('[data-filter-theme]').forEach((chip) => {
      const id = chip.getAttribute('data-filter-theme');
      chip.setAttribute('aria-pressed', String(id === '' ? filters.themes.size === 0 : filters.themes.has(id)));
    });
  }

  /** Turn a theme on or off; the empty id means "all themes". */
  function pickTheme(themeId) {
    if (themeId === '') filters.themes.clear();
    else if (filters.themes.has(themeId)) filters.themes.delete(themeId);
    else filters.themes.add(themeId);
    syncThemeChips();
    refresh();
  }

  /** Reset every control to the default view. */
  function clearFilters() {
    dom.form.reset();
    filters.themes.clear();
    syncThemeChips();
    refresh();
    dom.search.focus();
  }

  /** Apply the filters and redraw the list and the result count. */
  function refresh() {
    readControls();
    visible = sortIdeas(filterIdeas(IDEAS, filters, store.shortlist), filters.sort);
    renderList(dom.list, visible, {
      selectedId,
      isShortlisted: (id) => store.isShortlisted(id),
      onSelect: (id, trigger) => select(id, { trigger }),
      onToggle,
      onClear: clearFilters,
    });
    dom.count.textContent = visible.length === IDEAS.length ? `Showing all ${IDEAS.length} ideas` : `Showing ${visible.length} of ${IDEAS.length} ideas`;
    dom.clear.hidden = !hasActiveFilters();
    onVisibleChange(new Set(visible.map((idea) => idea.id)));
  }

  /** Previous and next idea in the list as it is filtered and sorted now. */
  function neighbours(id) {
    const order = visible.some((idea) => idea.id === id) ? visible : IDEAS;
    const index = order.findIndex((idea) => idea.id === id);
    return { prev: order[index - 1] ?? null, next: order[index + 1] ?? null };
  }

  /** Build the write-up for the chosen idea. */
  function detailFor(idea, headingId) {
    const { prev, next } = neighbours(idea.id);
    return renderDetail(idea, {
      headingId,
      isShortlisted: (id) => store.isShortlisted(id),
      onToggle,
      onSelect: (id) => select(id, { focusHeading: true }),
      prev,
      next,
    });
  }

  /**
   * Show the chosen idea: in the side panel on wide screens, in the dialog on phones.
   * @param {{focusHeading?: boolean}} [options] Move focus to the idea's name.
   */
  function showDetail({ focusHeading = false } = {}) {
    const idea = findIdea(selectedId) ?? IDEAS[0];
    if (WIDE.matches) {
      dom.panel.replaceChildren(detailFor(idea, 'detail-title'));
      dom.panel.scrollTop = 0;
      if (focusHeading) document.getElementById('detail-title')?.focus({ preventScroll: true });
      return;
    }
    dom.dialogBody.replaceChildren(detailFor(idea, 'dialog-title'));
    if (!dom.dialog.open) {
      dom.dialog.showModal();
      document.documentElement.classList.add('has-dialog');
    }
    dom.dialogBody.scrollTop = 0;
    if (focusHeading) document.getElementById('dialog-title')?.focus();
  }

  /**
   * Choose an idea.
   * @param {string} id
   * @param {{trigger?: Element|null, reveal?: boolean, focusHeading?: boolean, updateHash?: boolean}} [options]
   *   trigger: element to refocus later; reveal: scroll the explorer into view on wide screens.
   */
  function select(id, { trigger = null, reveal = false, focusHeading = false, updateHash = true } = {}) {
    if (!findIdea(id)) return;
    selectedId = id;
    if (trigger instanceof HTMLElement) returnFocusTo = trigger;
    markCurrent(dom.list, id);
    showDetail({ focusHeading });
    if (reveal && WIDE.matches) dom.section.scrollIntoView({ behavior: motionAllowed() ? 'smooth' : 'auto', block: 'start' });
    if (updateHash && window.location.hash.slice(1) !== id) window.location.hash = id;
  }

  /** The idea id in the page hash, or null when the hash names something else. */
  function idFromHash() {
    const id = decodeURIComponent(window.location.hash.slice(1));
    return findIdea(id) ? id : null;
  }

  /**
   * Follow a hash change, e.g. the back button. Skips ideas already on screen,
   * because our own select() also changes the hash and would redraw twice.
   */
  function applyHash() {
    const id = idFromHash();
    if (!id) return;
    const alreadyShown = id === selectedId && (WIDE.matches || dom.dialog.open);
    if (!alreadyShown) select(id, { reveal: true, updateHash: false });
  }

  /** Wire the controls, the dialog and the hash. */
  function bindEvents() {
    dom.form.addEventListener('submit', (event) => event.preventDefault());
    dom.search.addEventListener('input', refresh);
    [dom.directOnly, dom.hideCrowded, dom.shortlistOnly, dom.sort, ...dom.riskInputs].forEach((input) => input.addEventListener('change', refresh));
    dom.clear.addEventListener('click', clearFilters);
    dom.dialogClose.addEventListener('click', () => dom.dialog.close());
    dom.dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('has-dialog');
      returnFocusTo?.focus();
    });
    window.addEventListener('hashchange', applyHash);
    WIDE.addEventListener('change', () => {
      if (!WIDE.matches) return;
      if (dom.dialog.open) dom.dialog.close();
      showDetail();
    });
  }

  return {
    /** Draw everything for the first time and honour a shared link. */
    start() {
      buildThemeChips(dom.themeChips, pickTheme);
      bindEvents();
      refresh();
      const sharedId = idFromHash();
      if (sharedId) select(sharedId, { reveal: true, updateHash: false });
      else if (WIDE.matches) showDetail();
    },
    select,
    /** Ids that pass the current filters. */
    visibleIds() {
      return new Set(visible.map((idea) => idea.id));
    },
    /** The "shortlist only" view must follow the shortlist as it changes. */
    onShortlistChange() {
      if (filters.shortlistOnly) refresh();
    },
  };
}
