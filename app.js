/**
 * Обвивката: навигация по роли, маршрути в адреса, горна лента, лента с
 * обяви, известия, командна палитра, клавишни комбинации и теми.
 */
import {
  S, UI, ACT, INP, CHG, SUB, load, save, setRenderer, rerender, go, esc, norm, isRole, myName, me,
  nowLabel, nowTile, toast, modal, closeModal, fmtDate, todayIso,
} from './core.js';
import { VIEWS, ACCENTS } from './views.js';
import { SCHOOL } from './data.js';

/** Разделите: адрес, име, буква за G + буква, роли (S ученик, P родител, T учител, D директор). */
const ROUTES = [
  { id: 'tablo', label: 'Табло', key: 't', roles: 'SPTD' },
  { id: 'ocenki', label: 'Оценки', key: 'o', roles: 'SP' },
  { id: 'dnevnik', label: 'Дневник', key: 'e', roles: 'T' },
  { id: 'prisastvie', label: 'Присъствие', key: 'r', roles: 'T' },
  { id: 'otsastviya', label: 'Отсъствия', key: 'a', roles: 'SPT' },
  { id: 'programa', label: 'Програма', key: 'p', roles: 'SPT' },
  { id: 'domashni', label: 'Домашни', key: 'd', roles: 'SPT' },
  { id: 'kontrolni', label: 'Контролни', key: 'k', roles: 'SPT' },
  { id: 'kalendar', label: 'Календар', key: 'c', roles: 'SPTD' },
  { id: 'saobshteniya', label: 'Съобщения', key: 's', roles: 'SPTD' },
  { id: 'obyavi', label: 'Обяви', key: 'b', roles: 'SPTD' },
  { id: 'otzivi', label: 'Отзиви', key: 'z', roles: 'SPT' },
  { id: 'klas', label: 'Клас', key: 'l', roles: 'SPT' },
  { id: 'statistika', label: 'Статистика', key: 'x', roles: 'SP' },
  { id: 'uchilishte', label: 'Училище', key: 'u', roles: 'D' },
  { id: 'stol', label: 'Стол', key: 'm', roles: 'SPTD' },
  { id: 'nastroyki', label: 'Настройки', key: 'n', roles: 'SPTD' },
  { id: 'funkcii', label: 'Функции', key: 'f', roles: 'SPTD' },
];
const ROLE_CODE = { student: 'S', parent: 'P', teacher: 'T', director: 'D' };
const ROLE_WORD = { student: 'Ученик', parent: 'Родител', teacher: 'Учител', director: 'Директор' };
const THEME_ORDER = ['system', 'light', 'dark'];
const THEME_WORD = { system: 'Авто', light: 'Светла', dark: 'Тъмна' };

const $ = (id) => document.getElementById(id);
const allowed = (r) => r.roles.includes(ROLE_CODE[S.role]);
const routes = () => ROUTES.filter(allowed);
function currentRoute() {
  const id = location.hash.slice(1);
  const r = ROUTES.find((x) => x.id === id);
  return r && allowed(r) ? r.id : 'tablo';
}

/* ---------- Изглед ---------- */
function badge(id) {
  if (id === 'saobshteniya') return S.messages.filter((m) => m.folder === 'in' && !m.read).length;
  if (id === 'domashni' && isRole('student', 'parent')) return S.homework.filter((h) => !S.hwDone[h.id] && h.due < todayIso()).length;
  if (id === 'otsastviya' && isRole('teacher')) return S.absences.filter((a) => a.req?.status === 'pending').length;
  if (id === 'otzivi' && isRole('parent')) return S.remarks.filter((r) => r.s === S.me && !r.signed).length;
  return 0;
}
function renderNav(active) {
  $('nav').innerHTML = routes().map((r) => {
    const n = badge(r.id);
    return `<a class="nav__link" href="#${r.id}"${r.id === active ? ' aria-current="page"' : ''}><span>${r.label}</span>${n ? `<b class="nav__badge" aria-label="${n} нови">${n}</b>` : ''}<kbd class="nav__key" aria-hidden="true">G ${r.key.toUpperCase()}</kbd></a>`;
  }).join('');
  $('who').innerHTML = `<b>${esc(myName())}</b><span>${ROLE_WORD[S.role]} · ${SCHOOL.cls}</span>`;
}
/** Selector that finds the same control after a redraw. */
function focusSelector(el) {
  const keys = ['act', 'id', 'key', 'val', 'v', 's', 'd'].filter((k) => el.dataset[k] != null);
  return keys.length ? `${el.tagName.toLowerCase()}${keys.map((k) => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join('')}` : '';
}
function render() {
  const id = currentRoute();
  const active = document.activeElement;
  const inMain = active && active !== document.body && active.closest('#main');
  const focusId = inMain ? active.id : '';
  const focusSel = inMain && !focusId ? focusSelector(active) : '';
  const caret = focusId && 'selectionStart' in active ? active.selectionStart : null;
  $('main').innerHTML = VIEWS[id]();
  renderNav(id);
  updateBell();
  if (focusSel) document.querySelector(`#main ${focusSel}`)?.focus({ preventScroll: true });
  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) {
      el.focus({ preventScroll: true });
      if (caret != null) { try { el.setSelectionRange(caret, caret); } catch { /* полето не поддържа курсор */ } }
    }
  }
}
setRenderer(render);

function onRoute() {
  closeDrawer();
  render();
  window.scrollTo({ top: 0 });
  $('main').querySelector('.phead__title')?.focus({ preventScroll: true });
}

/* ---------- Предпочитания ---------- */
function applyPrefs() {
  const p = S.prefs;
  const root = document.documentElement;
  if (p.theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', p.theme);
  root.style.fontSize = `${p.font}%`;
  root.dataset.density = p.density;
  if (p.motion === 'reduce') root.dataset.motion = 'reduce';
  else delete root.dataset.motion;
  const [light, dark] = ACCENTS[p.accent] ?? ACCENTS.blue;
  root.style.setProperty('--accent-l', light);
  root.style.setProperty('--accent-d', dark);
  $('theme-btn').textContent = THEME_WORD[p.theme];
  $('theme-btn').setAttribute('aria-label', `Тема: ${THEME_WORD[p.theme]}. Смени`);
  $('ticker').hidden = !p.ticker;
}

/* ---------- Лента с обяви и часовник ---------- */
function renderTicker() {
  const items = S.announcements.slice().sort((a, b) => b.date.localeCompare(a.date)).map((a) => `<a class="ticker__item" href="#obyavi"><b>${esc(a.tag)}</b> ${esc(a.title)}</a>`).join('<span class="ticker__sep" aria-hidden="true">✱</span>');
  $('ticker').innerHTML = `<div class="ticker__track"><div class="ticker__run">${items}<span class="ticker__sep" aria-hidden="true">✱</span></div><div class="ticker__run" aria-hidden="true">${items}<span class="ticker__sep">✱</span></div></div>`;
}
function tick() {
  const d = new Date();
  $('clock').innerHTML = `<b class="mono">${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</b><span>${esc(nowLabel())}</span>`;
  const tile = $('now-tile');
  if (tile) tile.innerHTML = nowTile();
}

/* ---------- Известия ---------- */
function updateBell() {
  const n = S.notifs.filter((x) => !x.read).length;
  $('bell-count').textContent = n ? String(n) : '';
  $('bell').setAttribute('aria-label', n ? `Известия, ${n} нови` : 'Известия');
}
ACT.bell = () => {
  const list = S.notifs.slice(0, 20);
  modal('Известия', list.length ? `<ul class="notifs">${list.map((x) => `<li><button type="button" class="notif${x.read ? '' : ' is-unread'}" data-act="notif-go" data-id="${x.id}"><span>${esc(x.text)}</span><small class="mono">${fmtDate(x.date)}</small></button></li>`).join('')}</ul><button type="button" class="btn" data-act="notif-all">Маркирай всички като прочетени</button>` : '<p class="empty">Няма известия.</p>');
};
ACT['notif-go'] = (el) => {
  const x = S.notifs.find((n) => n.id === el.dataset.id);
  x.read = true;
  save();
  closeModal();
  go(x.route);
  updateBell();
};
ACT['notif-all'] = () => {
  S.notifs.forEach((x) => { x.read = true; });
  save();
  closeModal();
  updateBell();
  toast('Всички известия са прочетени');
};

/* ---------- Роли и тема ---------- */
function setRole(role) {
  S.role = role;
  save();
  Object.keys(UI).forEach((k) => delete UI[k]);
  $('role').value = role;
  toast(`Гледате като ${ROLE_WORD[role].toLowerCase()}`);
  if (!allowed(ROUTES.find((r) => r.id === location.hash.slice(1)) ?? ROUTES[0])) go('tablo');
  else render();
}
CHG.role = (el) => setRole(el.value);
ACT.theme = () => {
  S.prefs.theme = THEME_ORDER[(THEME_ORDER.indexOf(S.prefs.theme) + 1) % 3];
  save();
  applyPrefs();
  if (currentRoute() === 'nastroyki') render();
};

/* ---------- Меню за телефон ---------- */
function closeDrawer() {
  document.body.classList.remove('drawer-open');
  $('menu-btn').setAttribute('aria-expanded', 'false');
}
ACT.menu = () => {
  const open = !document.body.classList.contains('drawer-open');
  document.body.classList.toggle('drawer-open', open);
  $('menu-btn').setAttribute('aria-expanded', String(open));
  if (open) $('nav').querySelector('a')?.focus();
};
ACT.scrim = closeDrawer;
ACT.skip = () => $('main').querySelector('.phead__title')?.focus();

/* ---------- Командна палитра ---------- */
let palItems = [];
let palIndex = 0;
function paletteIndex() {
  const out = routes().map((r) => ({ label: r.label, hint: `Раздел · G ${r.key.toUpperCase()}`, run: () => go(r.id) }));
  out.push({ label: 'Смени темата', hint: 'Действие', run: ACT.theme });
  Object.entries(ROLE_WORD).filter(([k]) => k !== S.role).forEach(([k, w]) => out.push({ label: `Гледай като ${w.toLowerCase()}`, hint: 'Роля', run: () => setRole(k) }));
  out.push({ label: 'Ново съобщение', hint: 'Действие', run: () => ACT['msg-new']() });
  out.push({ label: 'Клавишни комбинации', hint: 'Помощ · ?', run: showKeys });
  if (isRole('student', 'parent')) S.subjects.filter((s) => s.graded).forEach((s) => out.push({ label: s.name, hint: `Оценки · ${s.short}`, run: () => { UI.gq = s.short; go('ocenki'); } }));
  S.homework.forEach((h) => out.push({ label: h.title, hint: `Домашно · до ${fmtDate(h.due)}`, run: () => { UI.hf = 'all'; go('domashni'); } }));
  S.messages.forEach((m) => out.push({ label: m.subj, hint: 'Съобщение', run: () => { UI.mf = m.folder; UI.mo = m.id; m.read = true; save(); go('saobshteniya'); } }));
  S.announcements.forEach((a) => out.push({ label: a.title, hint: `Обява · ${a.tag}`, run: () => go('obyavi') }));
  if (!isRole('director')) S.students.forEach((s) => out.push({ label: s.name, hint: `Ученик · № ${s.num}`, run: () => { UI.cq = s.first; go('klas'); } }));
  return out;
}
function drawPalette() {
  const q = norm($('pal-q').value);
  palItems = paletteIndex().filter((x) => !q || norm(`${x.label} ${x.hint}`).includes(q)).slice(0, 40);
  palIndex = Math.min(palIndex, Math.max(0, palItems.length - 1));
  $('pal-list').innerHTML = palItems.length ? palItems.map((x, i) => `<li role="option" id="pal-${i}" aria-selected="${i === palIndex}" class="pal__item" data-act="pal-run" data-i="${i}"><span>${esc(x.label)}</span><small>${esc(x.hint)}</small></li>`).join('') : '<li class="pal__none">Нищо не намерих.</li>';
  $('pal-q').setAttribute('aria-activedescendant', palItems.length ? `pal-${palIndex}` : '');
  document.getElementById(`pal-${palIndex}`)?.scrollIntoView({ block: 'nearest' });
}
function openPalette() {
  const d = $('palette');
  $('pal-q').value = '';
  palIndex = 0;
  drawPalette();
  if (!d.open) d.showModal();
  $('pal-q').focus();
}
function runPalette(i) {
  const item = palItems[i];
  $('palette').close();
  item?.run();
}
ACT.palette = openPalette;
ACT['pal-run'] = (el) => runPalette(Number(el.dataset.i));

function showKeys() {
  modal('Клавишни комбинации', `<p>Натиснете G, после буквата. Работи и на кирилица.</p><ul class="keys">${routes().map((r) => `<li><kbd>G</kbd> <kbd>${r.key.toUpperCase()}</kbd><span>${r.label}</span></li>`).join('')}<li><kbd>Ctrl</kbd> <kbd>K</kbd><span>Търсене и команди</span></li><li><kbd>/</kbd><span>Търсене и команди</span></li><li><kbd>?</kbd><span>Тази помощ</span></li><li><kbd>Esc</kbd><span>Затваря прозорец</span></li></ul>`);
}

/* ---------- Събития ---------- */
function bindEvents() {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || t.disabled) return;
    const fn = ACT[t.dataset.act];
    if (fn) { e.preventDefault(); fn(t, e); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target.closest('[data-inp]');
    if (t) INP[t.dataset.inp]?.(t, e);
  });
  document.addEventListener('change', (e) => {
    const t = e.target.closest('[data-chg]');
    if (t) CHG[t.dataset.chg]?.(t, e);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-sub]');
    if (!f) return;
    e.preventDefault();
    SUB[f.dataset.sub]?.(f, new FormData(f));
  });
  $('pal-q').addEventListener('input', () => { palIndex = 0; drawPalette(); });
  $('pal-q').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); palIndex = Math.min(palItems.length - 1, palIndex + 1); drawPalette(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); palIndex = Math.max(0, palIndex - 1); drawPalette(); }
    if (e.key === 'Enter') { e.preventDefault(); runPalette(palIndex); }
  });
  // Клик по фона на диалога го затваря.
  [$('palette'), $('modal')].forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  let gWait = 0;
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); openPalette(); return; }
    const tag = e.target.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.target.isContentEditable || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { closeDrawer(); return; }
    if (e.code === 'Slash' && e.shiftKey) { e.preventDefault(); showKeys(); return; }
    if (e.code === 'Slash') { e.preventDefault(); openPalette(); return; }
    // По физическия клавиш, за да работи и на българска подредба.
    if (gWait && Date.now() - gWait < 1500) {
      gWait = 0;
      const r = routes().find((x) => e.code === `Key${x.key.toUpperCase()}`);
      if (r) { e.preventDefault(); go(r.id); }
      return;
    }
    if (e.code === 'KeyG') gWait = Date.now();
  });

  window.addEventListener('hashchange', onRoute);
  document.addEventListener('prefs', applyPrefs);
  document.addEventListener('ticker', renderTicker);
  document.addEventListener('notifs', () => { updateBell(); renderNav(currentRoute()); });
  window.matchMedia('(min-width: 960px)').addEventListener('change', closeDrawer);
}

function start() {
  load();
  $('role').value = S.role;
  applyPrefs();
  renderTicker();
  bindEvents();
  render();
  tick();
  window.setInterval(tick, 15000);
  const st = me();
  if (isRole('student') && st.bday === todayIso().slice(5, 10)) toast(`Честит рожден ден, ${st.first}!`);
}

start();
