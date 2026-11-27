/**
 * Ядро: състоянието и съхранението му, датите, оценките, отсъствията,
 * звънецът и общите елементи на интерфейса (известия, прозорци, графики).
 */
import { seed, VERSION } from './data.js';

const KEY = `belezhnik:v${VERSION}`;

/** Цялото състояние. Пази се в браузъра на зрителя. */
export const S = {};
function fill(next) {
  Object.keys(S).forEach((k) => delete S[k]);
  Object.assign(S, next);
}
/** Временно състояние на изгледите (филтри, отворени елементи). Не се пази. */
export const UI = {};
/** Обработчици по data-act (клик), data-inp (въвеждане), data-chg (промяна), data-sub (форма). */
export const ACT = {};
export const INP = {};
export const CHG = {};
export const SUB = {};

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.v === VERSION) {
        fill(parsed);
        return;
      }
    }
  } catch {
    /* Хранилището е спряно: работим от паметта. */
  }
  fill(seed());
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* Няма хранилище: промените живеят до затваряне на страницата. */
  }
}

export function resetData() {
  fill(seed());
  save();
}

export function setState(next) {
  fill(next);
  save();
}

let renderFn = () => {};
export const setRenderer = (fn) => { renderFn = fn; };
export const rerender = () => renderFn();
export function go(route) {
  if (location.hash.slice(1) === route) rerender();
  else location.hash = route;
}

/* ---------- Текст ---------- */
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
export const uid = () => Math.random().toString(36).slice(2, 10);
export const norm = (t) => String(t ?? '').normalize('NFC').toLocaleLowerCase('bg').trim();
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* ---------- Дати ---------- */
const MON = ['яну', 'фев', 'мар', 'апр', 'май', 'юни', 'юли', 'авг', 'сеп', 'окт', 'ное', 'дек'];
export const MONTHS = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
export const WD = ['неделя', 'понеделник', 'вторник', 'сряда', 'четвъртък', 'петък', 'събота'];
export const WD_SHORT = ['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
export const DAYS = ['Понеделник', 'Вторник', 'Сряда', 'Четвъртък', 'Петък'];

const pad = (n) => String(n).padStart(2, '0');
export const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayIso = () => toIso(new Date());
export function parseIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function addDays(iso, n) {
  const d = parseIso(iso);
  d.setDate(d.getDate() + n);
  return toIso(d);
}
/** Колко дни има от a до b. */
export const daysDiff = (a, b) => Math.round((parseIso(b) - parseIso(a)) / 864e5);
/** Индекс на учебния ден: 0 за понеделник, -1 за събота и неделя. */
export function schoolDay(iso) {
  const w = parseIso(iso).getDay() - 1;
  return w >= 0 && w < 5 ? w : -1;
}
export function fmtDate(iso, { wd = false, year = false } = {}) {
  const d = parseIso(iso);
  return `${wd ? `${WD_SHORT[d.getDay()]}, ` : ''}${d.getDate()} ${MON[d.getMonth()]}${year ? ` ${d.getFullYear()}` : ''}`;
}
export function relDays(iso) {
  const n = daysDiff(todayIso(), iso);
  if (n === 0) return 'днес';
  if (n === 1) return 'утре';
  if (n === -1) return 'вчера';
  return n > 1 ? `след ${n} дни` : `преди ${-n} дни`;
}
/** Понеделникът на седмицата на датата. */
export function mondayOf(iso) {
  const d = parseIso(iso);
  const shift = (d.getDay() + 6) % 7;
  return addDays(iso, -shift);
}

/* ---------- Оценки по шестобалната система ---------- */
export const GRADE_WORD = { 2: 'Слаб', 3: 'Среден', 4: 'Добър', 5: 'Много добър', 6: 'Отличен' };
export const GRADE_TYPES = ['Устно', 'Работа в час', 'Домашна работа', 'Проект', 'Тест', 'Контролно', 'Класна работа'];
export const round2 = (x) => Math.round(x * 100) / 100;
/** Срочна оценка от среден успех: 5,50 се закръгля до 6. */
export const termGrade = (a) => (a == null ? null : Math.min(6, Math.max(2, Math.floor(round2(a) + 0.5))));
export const wordFor = (a) => (a == null ? 'няма оценки' : GRADE_WORD[termGrade(a)]);
export const fmtAvg = (a) => (a == null ? '—' : round2(a).toFixed(2).replace('.', ','));
export const avg = (list) => (list.length ? list.reduce((s, x) => s + x, 0) / list.length : null);

export const subj = (id) => S.subjects.find((s) => s.id === id) ?? { id, name: id, short: id, room: '', teacher: '' };
export const gradedSubjects = () => S.subjects.filter((s) => s.graded);
export const student = (id) => S.students.find((s) => s.id === id);
export const me = () => student(S.me);
export const isRole = (...roles) => roles.includes(S.role);
export const teacherSubs = () => S.subjects.filter((s) => s.teacher === S.teacherMe).map((s) => s.id);

export function person(id) {
  if (id === 'dir') return { id, name: S.director, role: 'Директор' };
  if (id === 'class') return { id, name: 'Родителите на 10 Б', role: 'Клас' };
  if (id === 'me') return { id, name: myName(), role: 'Аз' };
  const t = S.teachers.find((x) => x.id === id);
  if (!t) return { id, name: id, role: '' };
  const subs = S.subjects.filter((s) => s.teacher === id).map((s) => s.short).join(', ');
  return { ...t, role: id === S.classTeacher ? `Класен ръководител · ${subs}` : subs };
}
export function myName() {
  if (S.role === 'teacher') return S.teachers.find((t) => t.id === S.teacherMe).name;
  if (S.role === 'director') return S.director;
  if (S.role === 'parent') return `Родител на ${me().first}`;
  return me().name;
}
export const myId = () => (S.role === 'teacher' ? S.teacherMe : S.role === 'director' ? 'dir' : 'me');

export const gradesOf = (sid, sub) => S.grades.filter((g) => g.s === sid && (!sub || g.sub === sub));
export const subjectAvg = (sid, sub, extra = []) => avg([...gradesOf(sid, sub).map((g) => g.v), ...extra]);
export function overallAvg(sid) {
  return avg(gradedSubjects().map((s) => subjectAvg(sid, s.id)).filter((x) => x != null));
}
export const classSubjectAvg = (sub) => avg(S.students.map((st) => subjectAvg(st.id, sub)).filter((x) => x != null));
export const classOverall = () => avg(S.students.map((st) => overallAvg(st.id)).filter((x) => x != null));

/* ---------- Отсъствия ---------- */
/** Неизвинените заедно със закъсненията, превърнати по правилника (½ или ⅓). */
export function fracText(u, l, rule) {
  const whole = u + Math.floor(l / rule);
  const rem = l % rule;
  const f = rem === 0 ? '' : rule === 2 ? '½' : rem === 1 ? '⅓' : '⅔';
  if (!f) return String(whole);
  return whole === 0 ? f : `${whole} ${f}`;
}
export function absTotals(sid) {
  const list = S.absences.filter((a) => a.s === sid);
  const count = (k) => list.filter((a) => a.kind === k).length;
  const e = count('e');
  const u = count('u');
  const l = count('l');
  const rule = S.prefs.lateRule;
  return { e, u, l, list, unexcused: u + l / rule, text: fracText(u, l, rule) };
}
export const ABS_WORD = { e: 'Извинено', u: 'Неизвинено', l: 'Закъснение' };

/* ---------- Звънец ---------- */
const BREAKS = [10, 10, 20, 10, 10, 10, 10];
export const hm = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
export function bells() {
  const [h, m] = S.prefs.dayStart.split(':').map(Number);
  let t = h * 60 + m;
  const len = Number(S.prefs.lessonMin);
  return BREAKS.map((pause, i) => {
    const slot = { n: i + 1, start: t, end: t + len };
    t += len + pause;
    return slot;
  });
}
/** Какво става в училище точно сега. */
export function nowState(date = new Date()) {
  const wd = date.getDay() - 1;
  if (wd < 0 || wd > 4) return { kind: 'off' };
  const day = S.timetable[wd];
  const mins = date.getHours() * 60 + date.getMinutes();
  const slots = bells().slice(0, day.length);
  const cur = slots.find((x) => mins >= x.start && mins < x.end);
  if (cur) return { kind: 'lesson', n: cur.n, sub: day[cur.n - 1], left: cur.end - mins };
  const next = slots.find((x) => x.start > mins);
  if (next) return { kind: mins >= slots[0].start ? 'break' : 'before', next, left: next.start - mins, sub: day[next.n - 1] };
  return { kind: 'after' };
}
export function nowLabel() {
  const n = nowState();
  if (n.kind === 'lesson') return `${n.n}. час · ${subj(n.sub).short} · още ${n.left} мин`;
  if (n.kind === 'break') return `Междучасие · ${n.left} мин до ${subj(n.sub).short}`;
  if (n.kind === 'before') return `Първи час след ${n.left} мин`;
  if (n.kind === 'after') return 'Часовете свършиха';
  return 'Почивен ден';
}
export function nowTile() {
  const n = nowState();
  if (n.kind === 'lesson') {
    const s = subj(n.sub);
    return `<span class="tile__label">Сега · ${n.n}. час</span><span class="tile__big">${esc(s.short)}</span><span class="tile__foot">Звънец след ${n.left} мин · каб. ${esc(s.room)}</span>`;
  }
  if (n.kind === 'break' || n.kind === 'before') {
    return `<span class="tile__label">${n.kind === 'break' ? 'Междучасие' : 'Преди първия час'}</span><span class="tile__big">${n.left}<small> мин</small></span><span class="tile__foot">Следва ${esc(subj(n.sub).short)}, ${n.next.n}. час</span>`;
  }
  return `<span class="tile__label">Сега</span><span class="tile__big">Свободно</span><span class="tile__foot">${n.kind === 'after' ? 'Часовете за днес свършиха' : 'Днес няма часове'}</span>`;
}

/* ---------- Интерфейс ---------- */
export function toast(message, { undo } = {}) {
  const box = document.getElementById('toasts');
  const node = document.createElement('div');
  node.className = 'toast';
  node.innerHTML = `<span>${esc(message)}</span>${undo ? '<button type="button" class="toast__btn">Отмени</button>' : ''}`;
  if (undo) node.querySelector('button').addEventListener('click', () => { undo(); node.remove(); });
  box.append(node);
  window.setTimeout(() => node.remove(), undo ? 6500 : 3200);
}

export function modal(title, body, { wide = false, onMount } = {}) {
  const dialog = document.getElementById('modal');
  dialog.className = `modal${wide ? ' modal--wide' : ''}`;
  dialog.innerHTML = `<div class="modal__head"><h2 class="modal__title" id="modal-title">${esc(title)}</h2><button type="button" class="iconbtn" data-act="modal-close" aria-label="Затвори">✕</button></div><div class="modal__body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  onMount?.(dialog);
  return dialog;
}
export function closeModal() {
  const dialog = document.getElementById('modal');
  if (dialog.open) dialog.close();
}
ACT['modal-close'] = closeModal;

let pendingYes = null;
/** Потвърждение вътре в страницата, защото браузърните диалози не работят тук. */
export function confirmBox(text, yesLabel, onYes) {
  pendingYes = onYes;
  modal('Сигурни ли сте?', `<p>${esc(text)}</p><div class="row"><button type="button" class="btn btn--danger" data-act="confirm-yes">${esc(yesLabel)}</button><button type="button" class="btn" data-act="modal-close">Отказ</button></div>`);
}
ACT['confirm-yes'] = () => {
  const fn = pendingYes;
  pendingYes = null;
  closeModal();
  fn?.();
};

export async function copyText(text, label = 'Копирано') {
  try {
    await navigator.clipboard.writeText(text);
    toast(label);
  } catch {
    modal('Копирайте ръчно', `<p>Текстът е маркиран. Натиснете Ctrl+C.</p><textarea class="field mono" id="copy-area" rows="10" readonly>${esc(text)}</textarea>`, {
      onMount: (d) => { const t = d.querySelector('textarea'); t.focus(); t.select(); },
    });
  }
}
export const toCsv = (rows) => rows.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');

export function notify(text, route) {
  S.notifs.unshift({ id: uid(), text, date: todayIso(), read: false, route });
  save();
  document.dispatchEvent(new Event('notifs'));
}

/** Квадрат с оценка, както я пише учителят в бележника. */
export function chip(g, extra = '') {
  const age = daysDiff(g.date, todayIso());
  const fresh = age >= 0 && age <= 7;
  return `<button type="button" class="gr g${g.v} ${extra}" data-act="grade-info" data-id="${g.id}" title="${esc(g.type)} · ${fmtDate(g.date)}" aria-label="${g.v} ${GRADE_WORD[g.v]}, ${esc(g.type)}, ${fmtDate(g.date)}${fresh ? ', нова' : ''}">${g.v}${fresh ? '<i class="gr__new" aria-hidden="true"></i>' : ''}</button>`;
}

/** Хоризонтални стълбове. items: {label, value, cls, text} */
export function bars(items, max) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return `<ul class="bars">${items.map((i) => `<li class="bars__row"><span class="bars__label">${i.label}</span><span class="bars__track"><span class="bars__fill ${i.cls ?? ''}" style="width:${Math.max(0, (i.value / top) * 100)}%"></span></span><span class="bars__val mono">${i.text ?? i.value}</span></li>`).join('')}</ul>`;
}

/** Линейна графика в скалата от 2 до 6. */
export function lineChart(labels, series, label) {
  const W = 600;
  const H = 230;
  const L = 42;
  const R = 18;
  const T = 18;
  const B = 34;
  const iw = W - L - R;
  const ih = H - T - B;
  const x = (i) => L + (labels.length === 1 ? iw / 2 : (i * iw) / (labels.length - 1));
  const y = (v) => T + ih - ((v - 2) / 4) * ih;
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
  for (let v = 2; v <= 6; v += 1) out += `<line class="chart__grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="chart__ax" x="${L - 10}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  labels.forEach((l, i) => { out += `<text class="chart__ax" x="${x(i)}" y="${H - 10}" text-anchor="middle">${esc(l)}</text>`; });
  series.forEach((se) => {
    const pts = se.points.map((v, i) => (v == null ? null : [x(i), y(v)])).filter(Boolean);
    if (pts.length > 1) out += `<polyline class="chart__ln ${se.cls}" points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}"/>`;
    pts.forEach((p) => { out += `<rect class="chart__pt ${se.cls}" x="${(p[0] - 6).toFixed(1)}" y="${(p[1] - 6).toFixed(1)}" width="12" height="12"/>`; });
  });
  return `${out}</svg>`;
}
