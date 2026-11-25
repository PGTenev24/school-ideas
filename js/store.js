/**
 * Per-viewer state: the shortlist and display preferences. Saved in this
 * browser's localStorage when it is available. Storage can be blocked
 * (private windows, previews), so every access is guarded and the page
 * keeps working from memory.
 */

const SHORTLIST_KEY = 'school-ideas:shortlist';
const PREFS_KEY = 'school-ideas:prefs';
const THEME_VALUES = ['system', 'light', 'dark'];
const MOTION_VALUES = ['auto', 'reduce'];

/**
 * Read and parse a JSON value, or return the fallback if storage fails.
 * @param {string} key
 * @param {any} fallback
 */
function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Save a JSON value; silently keep it in memory only if storage fails.
 * @param {string} key
 * @param {any} value
 */
function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage unavailable: the value lives in memory for this visit. */
  }
}

/**
 * Accept only known preference values, so a damaged entry can't break the page.
 * @param {any} saved
 * @returns {{theme: string, motion: string}}
 */
function cleanPrefs(saved) {
  const prefs = saved && typeof saved === 'object' ? saved : {};
  return {
    theme: THEME_VALUES.includes(prefs.theme) ? prefs.theme : 'system',
    motion: MOTION_VALUES.includes(prefs.motion) ? prefs.motion : 'auto',
  };
}

/**
 * Create the store.
 * @param {Set<string>} validIds Ids that exist, so stale saved ids are dropped.
 */
export function createStore(validIds) {
  const listeners = new Set();
  const savedList = readJson(SHORTLIST_KEY, []);
  const shortlist = new Set(Array.isArray(savedList) ? savedList.filter((id) => validIds.has(id)) : []);
  const prefs = cleanPrefs(readJson(PREFS_KEY, {}));

  /** Tell every subscriber what changed. */
  function emit(change) {
    listeners.forEach((listener) => listener(change));
  }

  return {
    /** Ids on the shortlist, in the order they were added. */
    get shortlist() {
      return shortlist;
    },

    /** Current display preferences. */
    get prefs() {
      return { ...prefs };
    },

    /** @param {string} id */
    isShortlisted(id) {
      return shortlist.has(id);
    },

    /**
     * Add the idea if it is missing, remove it if present.
     * @param {string} id
     * @returns {boolean} true when the idea was added.
     */
    toggleShortlist(id) {
      const added = !shortlist.has(id);
      if (added) shortlist.add(id);
      else shortlist.delete(id);
      writeJson(SHORTLIST_KEY, [...shortlist]);
      emit({ type: 'shortlist', id, added });
      return added;
    },

    /**
     * Change one preference.
     * @param {'theme'|'motion'} key
     * @param {string} value
     */
    setPref(key, value) {
      prefs[key] = value;
      Object.assign(prefs, cleanPrefs(prefs));
      writeJson(PREFS_KEY, prefs);
      emit({ type: 'prefs', key });
    },

    /**
     * Listen for changes.
     * @param {(change: {type: string, id?: string, added?: boolean, key?: string}) => void} listener
     * @returns {() => void} Call to stop listening.
     */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
