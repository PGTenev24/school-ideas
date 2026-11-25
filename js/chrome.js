/**
 * Page chrome: section links with smooth scrolling, the active-section
 * marker, the phone menu, the theme and motion switches, and the toast.
 */
import { el, svg, ICONS, motionAllowed } from './dom.js';
import { mascot } from './mascot.js';

/** Theme switch cycles through these, starting from the system setting. */
const THEME_ORDER = ['system', 'light', 'dark'];
const THEME_WORDS = { system: 'Auto', light: 'Light', dark: 'Dark' };
const THEME_ICONS = { system: ICONS.auto, light: ICONS.sun, dark: ICONS.moon };

/** How long a toast stays on screen. */
const TOAST_MS = 2600;

/**
 * Scroll to a section and move focus to its heading, so keyboard and
 * screen-reader users land in the same place as everyone else.
 * @param {string} hash e.g. "#rules"
 */
export function goToSection(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  target.scrollIntoView({ behavior: motionAllowed() ? 'smooth' : 'auto', block: 'start' });
  const heading = target.querySelector('h1, h2');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
}

/**
 * In-page links scroll smoothly and leave the hash alone, because the hash
 * holds the chosen idea.
 * @param {HTMLDialogElement} menu
 */
function initSectionLinks(menu) {
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[data-scroll]') : null;
    const hash = link?.getAttribute('href');
    if (!hash?.startsWith('#')) return;
    event.preventDefault();
    if (menu.open) menu.close();
    goToSection(hash);
  });
}

/** Underline the nav link of the section in the middle of the screen. */
function initActiveSection() {
  const links = [...document.querySelectorAll('.site-nav a[data-scroll], .menu-sheet a[data-scroll]')];
  const ids = [...new Set(links.map((link) => link.getAttribute('href').slice(1)))];
  const sections = ['hero', ...ids].map((id) => document.getElementById(id)).filter(Boolean);
  const setCurrent = (id) =>
    links.forEach((link) => {
      if (link.getAttribute('href') === `#${id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((section) => observer.observe(section));
}

/**
 * The phone menu: a bottom sheet within thumb reach.
 * @returns {HTMLDialogElement}
 */
function initMenu() {
  const menu = /** @type {HTMLDialogElement} */ (document.getElementById('menu-sheet'));
  const openButton = document.getElementById('menu-toggle');
  openButton.addEventListener('click', () => {
    menu.showModal();
    openButton.setAttribute('aria-expanded', 'true');
  });
  document.getElementById('menu-close').addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => openButton.setAttribute('aria-expanded', 'false'));
  // A click on the backdrop lands on the dialog itself, outside its content.
  menu.addEventListener('click', (event) => event.target === menu && menu.close());
  return menu;
}

/**
 * Theme switch: Auto follows the system, Light and Dark override it.
 * @param {ReturnType<typeof import('./store.js').createStore>} store
 */
function initTheme(store) {
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  const render = () => {
    const theme = store.prefs.theme;
    if (theme === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
    buttons.forEach((button) => {
      button.querySelector('.theme-toggle__icon').replaceChildren(svg(THEME_ICONS[theme]));
      button.querySelector('.theme-toggle__text').textContent = THEME_WORDS[theme];
      button.setAttribute('aria-label', `Colour theme: ${THEME_WORDS[theme]}. Change it`);
    });
  };
  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const next = THEME_ORDER[(THEME_ORDER.indexOf(store.prefs.theme) + 1) % THEME_ORDER.length];
      store.setPref('theme', next);
      render();
    }),
  );
  render();
}

/**
 * Motion switch in the footer. The system setting always applies as well.
 * @param {ReturnType<typeof import('./store.js').createStore>} store
 */
function initMotion(store) {
  const button = document.getElementById('motion-toggle');
  const render = () => {
    const reduce = store.prefs.motion === 'reduce';
    if (reduce) document.documentElement.setAttribute('data-motion', 'reduce');
    else document.documentElement.removeAttribute('data-motion');
    button.setAttribute('aria-pressed', String(reduce));
  };
  button.addEventListener('click', () => {
    store.setPref('motion', store.prefs.motion === 'reduce' ? 'auto' : 'reduce');
    render();
  });
  render();
}

/**
 * Set up the header, menu, theme and motion switches.
 * @param {ReturnType<typeof import('./store.js').createStore>} store
 */
export function initChrome(store) {
  const menu = initMenu();
  initSectionLinks(menu);
  initActiveSection();
  initTheme(store);
  initMotion(store);
}

/**
 * A short message in the corner with the mascot. The live region stays in
 * the page, so screen readers announce each new message.
 * @param {HTMLElement} node
 */
export function createToast(node) {
  let timer = 0;
  return {
    /**
     * @param {string} message
     * @param {'cheer'|'think'} [pose]
     */
    show(message, pose = 'cheer') {
      node.classList.add('is-visible');
      node.replaceChildren(el('span', { class: 'toast__mascot' }, mascot(pose)), el('span', { class: 'toast__text', text: message }));
      window.clearTimeout(timer);
      timer = window.setTimeout(() => node.classList.remove('is-visible'), TOAST_MS);
    },
  };
}
