/**
 * Small DOM helpers: an element builder, inline icons and the shared marks
 * (rank ring, rating squares, badges). They build nodes and hold no state.
 */

/**
 * Create an element. In `attrs`, `class`, `text`, `dataset` and `on…` handlers
 * are special; everything else becomes an attribute. Empty values are skipped.
 * @param {string} tag
 * @param {Record<string, any>} [attrs]
 * @param {any} [children] A node, a string or a nested array of them.
 * @returns {HTMLElement}
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  appendChildren(node, children);
  return node;
}

/**
 * Append strings, nodes or nested arrays, skipping empty values.
 * @param {Node} node
 * @param {any} children
 */
function appendChildren(node, children) {
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(node, child);
    else node.append(child instanceof Node ? child : String(child));
  }
}

/**
 * Turn trusted SVG markup into a node. Only for icons and the mascot, which
 * are written in this codebase; never pass text from users or the URL here.
 * @param {string} markup
 * @returns {Element}
 */
export function svg(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup.trim();
  return /** @type {Element} */ (template.content.firstElementChild);
}

/** Inline icons drawn with currentColor, so they follow the theme. */
export const ICONS = {
  star: '<svg class="icon icon--star" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>',
  prev: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg>',
  close: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  sun: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
  moon: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  auto: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><path class="icon__fill" d="M12 3.5a8.5 8.5 0 0 1 0 17z"/></svg>',
};

/**
 * A rank number circled by hand in red pen, like a mark in an exercise book.
 * Screen readers hear "Rank 1".
 * @param {number} rank
 * @param {'md'|'lg'} [size]
 * @returns {HTMLElement}
 */
export function rankMark(rank, size = 'md') {
  return el('span', { class: `rank rank--${size}` }, [
    svg('<svg class="rank__ring" viewBox="0 0 50 42" aria-hidden="true" focusable="false"><path d="M31 5.5C17 3.2 5.2 9.8 5.2 21c0 10 9.8 16.2 20.6 15.4C37.8 35.6 45 28.6 44.3 18.6 43.6 9.4 35.4 4.4 24.6 5.2c-3 .2-5.6 1-7.8 2"/></svg>'),
    el('span', { class: 'sr-only', text: 'Rank ' }),
    el('span', { class: 'rank__num', text: String(rank) }),
  ]);
}

/**
 * Five notebook squares showing a 1–5 rating. The visible label is short;
 * screen readers get the full sentence instead.
 * @param {'ceiling'|'risk'} kind
 * @param {number} value 1–5
 * @param {string[]} words Labels indexed by value.
 * @param {string} [tone] good, warn or bad, used to colour risk.
 * @returns {HTMLElement}
 */
export function meter(kind, value, words, tone) {
  const fullName = kind === 'ceiling' ? 'Jury ceiling' : 'Build risk';
  const shortName = kind === 'ceiling' ? 'Ceiling' : 'Risk';
  const squares = Array.from({ length: 5 }, (_, index) => el('i', { class: index < value ? 'is-on' : null }));
  return el('span', { class: `meter meter--${kind}`, dataset: tone ? { tone } : {} }, [
    el('span', { class: 'meter__label', 'aria-hidden': 'true', text: shortName }),
    el('span', { class: 'meter__squares', 'aria-hidden': 'true' }, squares),
    el('span', { class: 'sr-only', text: `${fullName}: ${words[value]}, ${value} of 5.` }),
  ]);
}

/**
 * Small text badge for things that should catch the eye.
 * @param {string} text
 * @param {'plain'|'warn'|'bad'} [tone]
 * @returns {HTMLElement}
 */
export function badge(text, tone = 'plain') {
  return el('span', { class: `badge badge--${tone}`, text });
}

/**
 * True unless the viewer asked for less motion, in the system or on the page.
 * @returns {boolean}
 */
export function motionAllowed() {
  const pageSetting = document.documentElement.getAttribute('data-motion') === 'reduce';
  return !pageSetting && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
