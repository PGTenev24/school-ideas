/**
 * Всички раздели на дневника. Всеки изглед връща HTML; действията се
 * регистрират в ACT / INP / CHG / SUB и се хващат с делегиране в app.js.
 */
import {
  S, UI, ACT, INP, CHG, SUB, save, rerender, go, esc, uid, norm, plural,
  todayIso, parseIso, addDays, daysDiff, fmtDate, relDays, mondayOf, schoolDay, MONTHS, DAYS, toIso,
  GRADE_WORD, GRADE_TYPES, termGrade, wordFor, fmtAvg, avg, subj, gradedSubjects, student, me, person, myId,
  isRole, teacherSubs, gradesOf, subjectAvg, overallAvg, classSubjectAvg, classOverall,
  absTotals, fracText, ABS_WORD, bells, hm, nowState, nowTile,
  toast, modal, closeModal, confirmBox, copyText, toCsv, notify, chip, bars, lineChart, resetData, setState,
} from './core.js';
import { SCHOOL, HOLIDAYS } from './data.js';

/* ---------- Общи парчета ---------- */
const ui = (key, def) => {
  if (!(key in UI)) UI[key] = def;
  return UI[key];
};
const head = (title, sub = '', actions = '') => `<header class="phead"><div class="phead__text"><h1 class="phead__title" tabindex="-1">${title}</h1>${sub ? `<p class="phead__sub">${sub}</p>` : ''}</div>${actions ? `<div class="phead__act">${actions}</div>` : ''}</header>`;
const card = (title, body, { cls = '', act = '' } = {}) => `<section class="card ${cls}"><div class="card__head"><h2 class="card__title">${title}</h2>${act}</div><div class="card__body">${body}</div></section>`;
const empty = (text) => `<p class="empty">${text}</p>`;
const pill = (text, cls = '') => `<span class="pill ${cls}">${text}</span>`;
const link = (route, text) => `<a class="lnk" href="#${route}">${text} →</a>`;
const opts = (list, value) => list.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(l)}</option>`).join('');
const select = (id, list, value, attrs = '') => `<select class="field" id="${id}" ${attrs}>${opts(list, value)}</select>`;
const fld = (label, control, cls = '') => `<label class="fld ${cls}"><span class="fld__label">${label}</span>${control}</label>`;
const uiSelect = (id, key, list, value) => select(id, list, value, `data-chg="ui" data-key="${key}"`);
const seg = (key, items, value) => `<div class="seg" role="group">${items.map(([v, l]) => `<button type="button" class="seg__btn" aria-pressed="${String(v) === String(value)}" data-act="ui-set" data-key="${key}" data-val="${esc(v)}">${l}</button>`).join('')}</div>`;
const subjectOptions = (list = gradedSubjects(), all = 'Всички предмети') => [...(all ? [['', all]] : []), ...list.map((s) => [s.id, s.name])];
const byDate = (a, b) => a.date.localeCompare(b.date);

INP.ui = (el) => { UI[el.dataset.key] = el.value; rerender(); };
CHG.ui = (el) => { UI[el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value; rerender(); };
ACT['ui-set'] = (el) => { UI[el.dataset.key] = el.dataset.val; rerender(); };

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Добро утро';
  if (h < 18) return 'Добър ден';
  return 'Добър вечер';
}

/* ---------- Малки списъци, ползвани на много места ---------- */
function dayLessons(wd) {
  const day = S.timetable[wd];
  const slots = bells();
  const now = nowState();
  const isToday = schoolDay(todayIso()) === wd;
  return `<ol class="lessons">${day.map((sid, i) => {
    const s = subj(sid);
    const cur = isToday && now.kind === 'lesson' && now.n === i + 1;
    const mine = isRole('teacher') && teacherSubs().includes(sid);
    return `<li class="lesson${cur ? ' is-now' : ''}${mine ? ' is-mine' : ''}"><span class="lesson__n">${i + 1}</span><span class="lesson__t mono">${hm(slots[i].start)}–${hm(slots[i].end)}</span><span class="lesson__s">${esc(s.name)}${cur ? ' <b class="lesson__live">СЕГА</b>' : ''}</span><span class="lesson__r mono">${esc(s.room)}</span></li>`;
  }).join('')}</ol>`;
}

function hwRow(h) {
  const done = Boolean(S.hwDone[h.id]);
  const d = daysDiff(todayIso(), h.due);
  const status = done ? pill('Готово', 'pill--ok') : d < 0 ? pill('Просрочено', 'pill--bad') : d <= 1 ? pill(relDays(h.due), 'pill--hot') : pill(relDays(h.due));
  const canTick = isRole('student', 'parent');
  const canDelete = (h.personal && isRole('student', 'parent')) || (!h.personal && isRole('teacher') && teacherSubs().includes(h.sub));
  return `<li class="hw${done ? ' is-done' : ''}">${canTick ? `<label class="tick"><input type="checkbox" data-chg="hw-done" data-id="${h.id}"${done ? ' checked' : ''}><span class="sr-only">Готово: ${esc(h.title)}</span></label>` : ''}<div class="hw__text"><span class="hw__sub">${esc(h.sub ? subj(h.sub).short : 'Лично')}${h.personal ? ' · лична задача' : ''}</span><span class="hw__title">${esc(h.title)}</span><small class="mono">до ${fmtDate(h.due, { wd: true })}</small></div>${status}${canDelete ? `<button type="button" class="iconbtn" data-act="hw-del" data-id="${h.id}" aria-label="Изтрий ${esc(h.title)}">✕</button>` : ''}</li>`;
}
const hwList = (items) => (items.length ? `<ul class="hwlist">${items.map(hwRow).join('')}</ul>` : empty('Няма задачи тук.'));

CHG['hw-done'] = (el) => {
  S.hwDone[el.dataset.id] = el.checked;
  save();
  toast(el.checked ? 'Отбелязано като готово' : 'Върнато за довършване');
  rerender();
};
ACT['hw-del'] = (el) => {
  const i = S.homework.findIndex((h) => h.id === el.dataset.id);
  if (i < 0) return;
  const [h] = S.homework.splice(i, 1);
  save();
  rerender();
  toast('Задачата е изтрита', { undo: () => { S.homework.splice(i, 0, h); save(); rerender(); } });
};

function testRow(t) {
  const d = parseIso(t.date);
  const my = isRole('student', 'parent') ? gradesOf(S.me, t.sub).find((g) => g.date === t.date && g.type === t.kind) : null;
  const future = t.date >= todayIso();
  return `<li class="test${future ? '' : ' is-past'}"><span class="datebox"><b>${d.getDate()}</b><small>${MONTHS[d.getMonth()].slice(0, 3)}</small></span><div class="test__text"><span class="test__sub">${esc(subj(t.sub).name)}</span><span>${esc(t.kind)}: ${esc(t.topic)}</span></div>${my ? chip(my) : future ? pill(relDays(t.date), daysDiff(todayIso(), t.date) <= 3 ? 'pill--hot' : '') : pill('мина')}</li>`;
}
const testsList = (items) => (items.length ? `<ul class="tests">${items.map(testRow).join('')}</ul>` : empty('Няма насрочени контролни.'));

const sortedAnn = () => S.announcements.slice().sort((a, b) => Number(b.pin) - Number(a.pin) || b.date.localeCompare(a.date));
function annItem(a, full = false) {
  const mine = a.by === myId() && isRole('teacher', 'director');
  return `<article class="ann${a.pin ? ' is-pinned' : ''}"><div class="ann__meta">${a.pin ? pill('Закачено', 'pill--hl') : ''}${pill(esc(a.tag))}<span class="mono">${fmtDate(a.date)}</span></div><h3 class="ann__title">${esc(a.title)}</h3>${full ? `<p>${esc(a.body)}</p><p class="muted">${esc(person(a.by).name)}</p>` : ''}${full && mine ? `<button type="button" class="btn btn--small" data-act="ann-del" data-id="${a.id}">Изтрий</button>` : ''}</article>`;
}

/* ---------- Табло ---------- */
function tabloStudent() {
  const st = me();
  const a = overallAvg(st.id);
  const abs = absTotals(st.id);
  const today = todayIso();
  const open = S.homework.filter((h) => !S.hwDone[h.id]);
  const late = open.filter((h) => h.due < today);
  const hw = open.filter((h) => h.due >= today).sort((x, y) => x.due.localeCompare(y.due)).slice(0, 4);
  const tests = S.tests.filter((t) => t.date >= today).sort(byDate).slice(0, 3);
  const last = gradesOf(st.id).slice().sort((x, y) => y.date.localeCompare(x.date)).slice(0, 7);
  const wd = schoolDay(today);
  const parent = isRole('parent');
  const unsigned = S.remarks.filter((r) => r.s === st.id && !r.signed).length;
  return `${head(parent ? 'Здравейте' : `${greeting()}, ${esc(st.first)}`, `${parent ? `Детето ви: <b>${esc(st.name)}</b> · ` : ''}${SCHOOL.cls}, № ${st.num} · ${fmtDate(today, { wd: true, year: true })}`)}
  <div class="tiles">
    <a class="tile tile--grade g${termGrade(a) ?? ''}" href="#ocenki"><span class="tile__label">Общ успех</span><span class="tile__big">${fmtAvg(a)}</span><span class="tile__foot">${wordFor(a)}</span></a>
    <a class="tile${abs.unexcused >= S.prefs.warnAt ? ' tile--alarm' : ''}" href="#otsastviya"><span class="tile__label">Неизвинени</span><span class="tile__big">${abs.text}</span><span class="tile__foot">${abs.e} извинени · ${plural(abs.l, 'закъснение', 'закъснения')}</span></a>
    <div class="tile tile--now" id="now-tile" aria-live="off">${nowTile()}</div>
    <a class="tile" href="#domashni"><span class="tile__label">Домашни</span><span class="tile__big">${open.length}</span><span class="tile__foot">${late.length ? `${late.length} просрочени` : 'нищо просрочено'}</span></a>
  </div>
  ${parent && unsigned ? `<div class="banner">Имате ${plural(unsigned, 'неподписан отзив', 'неподписани отзива')}. ${link('otzivi', 'Към отзивите')}</div>` : ''}
  <div class="grid2">
    ${card('Днес', wd >= 0 ? dayLessons(wd) : empty('Днес няма часове. Хубава почивка!'), { act: link('programa', 'Седмицата') })}
    ${card('Последни оценки', last.length ? `<ul class="list">${last.map((g) => `<li class="list__row">${chip(g)}<span class="list__text"><b>${esc(subj(g.sub).name)}</b><small>${esc(g.type)} · ${fmtDate(g.date)}</small></span></li>`).join('')}</ul>` : empty('Още няма оценки.'), { act: link('ocenki', 'Всички') })}
    ${card('Предстоящи домашни', hwList(hw), { act: link('domashni', 'Всички') })}
    ${card('Контролни', testsList(tests), { act: link('kontrolni', 'График') })}
  </div>
  ${card('Обяви', sortedAnn().slice(0, 3).map((x) => annItem(x)).join(''), { act: link('obyavi', 'Всички обяви'), cls: 'card--flat' })}`;
}

function tabloTeacher() {
  const t = person(S.teacherMe);
  const subs = teacherSubs().filter((id) => subj(id).graded);
  const pending = S.absences.filter((a) => a.req?.status === 'pending');
  const unread = S.messages.filter((m) => m.folder === 'in' && !m.read).length;
  const wd = schoolDay(todayIso());
  return `${head(`${greeting()}, ${esc(t.name.split(' ')[0])}`, `${esc(t.role)} · ${fmtDate(todayIso(), { wd: true, year: true })}`)}
  <div class="tiles">
    <a class="tile" href="#klas"><span class="tile__label">Ученици в ${SCHOOL.cls}</span><span class="tile__big">${S.students.length}</span><span class="tile__foot">Вие сте класен ръководител</span></a>
    ${subs.map((id) => { const a = classSubjectAvg(id); return `<a class="tile tile--grade g${termGrade(a)}" href="#dnevnik"><span class="tile__label">Среден по ${esc(subj(id).short)}</span><span class="tile__big">${fmtAvg(a)}</span><span class="tile__foot">${wordFor(a)}</span></a>`; }).join('')}
    <a class="tile${pending.length ? ' tile--alarm' : ''}" href="#otsastviya"><span class="tile__label">Бележки за одобрение</span><span class="tile__big">${pending.length}</span><span class="tile__foot">${unread} непрочетени съобщения</span></a>
  </div>
  <div class="grid2">
    ${card('Днес в 10 Б', wd >= 0 ? dayLessons(wd) : empty('Днес няма часове.'), { act: link('prisastvie', 'Проверка на присъствие') })}
    ${card('Чакат одобрение', pending.length ? excuseTable(pending) : empty('Няма чакащи бележки.'), { act: link('otsastviya', 'Отсъствия') })}
    ${card('Последни теми', `<ul class="list">${S.topics.slice().sort(byDate).reverse().slice(0, 5).map((p) => `<li class="list__row"><span class="pill">${esc(subj(p.sub).short)}</span><span class="list__text"><b>${esc(p.text)}</b><small>${fmtDate(p.date, { wd: true })}</small></span></li>`).join('')}</ul>`, { act: link('dnevnik', 'Дневник') })}
    ${card('Контролни на класа', testsList(S.tests.filter((x) => x.date >= todayIso()).sort(byDate).slice(0, 4)), { act: link('kontrolni', 'График') })}
  </div>`;
}

function tabloDirector() {
  const classes = schoolClasses();
  const students = classes.reduce((s, c) => s + c.students, 0);
  const a = avg(classes.map((c) => c.avg));
  const u = classes.reduce((s, c) => s + c.absU, 0);
  const top = classes.slice().sort((x, y) => y.avg - x.avg).slice(0, 5);
  return `${head(`${greeting()}, г-жо Христова`, `${SCHOOL.name} · ${SCHOOL.year}`)}
  <div class="tiles">
    <a class="tile" href="#uchilishte"><span class="tile__label">Паралелки</span><span class="tile__big">${classes.length}</span><span class="tile__foot">от 8 до 12 клас</span></a>
    <a class="tile" href="#uchilishte"><span class="tile__label">Ученици</span><span class="tile__big">${students}</span><span class="tile__foot">${S.teachers.length} учители</span></a>
    <a class="tile tile--grade g${termGrade(a)}" href="#uchilishte"><span class="tile__label">Среден успех</span><span class="tile__big">${fmtAvg(a)}</span><span class="tile__foot">${wordFor(a)}</span></a>
    <a class="tile" href="#uchilishte"><span class="tile__label">Неизвинени</span><span class="tile__big">${u}</span><span class="tile__foot">общо в училището</span></a>
  </div>
  <div class="grid2">
    ${card('Най-силни паралелки', bars(top.map((c) => ({ label: esc(c.name), value: c.avg - 2, text: fmtAvg(c.avg), cls: `g${termGrade(c.avg)}` })), 4), { act: link('uchilishte', 'Всички') })}
    ${card('Последни обяви', sortedAnn().slice(0, 4).map((x) => annItem(x)).join(''), { act: link('obyavi', 'Публикувай') })}
  </div>`;
}

const tablo = () => (isRole('teacher') ? tabloTeacher() : isRole('director') ? tabloDirector() : tabloStudent());

/* ---------- Оценки ---------- */
function ocenki() {
  const st = me();
  const q = ui('gq', '');
  const type = ui('gtype', '');
  const sort = ui('gsort', 'plan');
  const sim = ui('sim', {});
  let rows = gradedSubjects().map((s, i) => {
    const all = gradesOf(st.id, s.id);
    const shown = all.filter((g) => !type || g.type === type);
    const extra = sim[s.id] ?? [];
    return { s, i, shown, extra, n: all.length, a: avg([...all.map((g) => g.v), ...extra]) };
  });
  if (q) rows = rows.filter((r) => norm(r.s.name).includes(norm(q)) || norm(r.s.short).includes(norm(q)));
  const sorters = {
    plan: (x, y) => x.i - y.i,
    name: (x, y) => x.s.name.localeCompare(y.s.name, 'bg'),
    'avg-desc': (x, y) => (y.a ?? 0) - (x.a ?? 0),
    'avg-asc': (x, y) => (x.a ?? 9) - (y.a ?? 9),
    count: (x, y) => y.n - x.n,
  };
  rows.sort(sorters[sort] ?? sorters.plan);
  const total = avg(gradedSubjects().map((s) => avg([...gradesOf(st.id, s.id).map((g) => g.v), ...(sim[s.id] ?? [])])).filter((x) => x != null));
  const simCount = Object.values(sim).flat().length;
  const mine = gradesOf(st.id);
  const dist = [6, 5, 4, 3, 2].map((v) => ({ label: `<span class="gr gr--sm g${v}">${v}</span> ${GRADE_WORD[v]}`, value: mine.filter((g) => g.v === v).length, cls: `g${v}` }));

  const table = `<div class="tbl"><table class="table gtable"><thead><tr><th scope="col">Предмет</th><th scope="col">I срок</th><th scope="col">Среден</th><th scope="col">Срочна</th><th scope="col">II срок</th><th scope="col">Годишна</th></tr></thead><tbody>
  ${rows.map((r) => {
    const tg = termGrade(r.a);
    return `<tr><th scope="row" data-label="Предмет"><span class="gtable__name">${esc(r.s.name)}</span><small class="muted">${esc(person(r.s.teacher).name)}</small></th><td data-label="I срок"><div class="chips">${r.shown.map((g) => chip(g)).join('')}${r.extra.map((v) => `<span class="gr g${v} gr--sim" title="Въображаема оценка">${v}</span>`).join('')}${r.shown.length + r.extra.length === 0 ? '<span class="muted">няма</span>' : ''}</div></td><td data-label="Среден" class="mono num">${fmtAvg(r.a)}</td><td data-label="Срочна">${tg ? `<span class="gr gr--term g${tg}" title="Предложение по средния успех">${tg}</span>` : '—'}</td><td data-label="II срок" class="muted">—</td><td data-label="Годишна" class="muted">—</td></tr>`;
  }).join('')}
  </tbody><tfoot><tr><th scope="row">Общ успех</th><td colspan="2" class="mono num">${fmtAvg(total)}</td><td colspan="3"><b>${wordFor(total)}</b>${simCount ? ' <span class="pill pill--hl">с въображаеми оценки</span>' : ''}</td></tr></tfoot></table></div>`;

  const needSub = ui('needSub', 'mat');
  const needTarget = Number(ui('needTarget', 6));
  return `${head('Оценки', `${esc(st.name)} · ${SCHOOL.cls} · първи срок ${SCHOOL.year}`, `<button type="button" class="btn" data-act="grades-csv">Копирай като CSV</button>`)}
  <div class="toolbar">
    ${fld('Търси предмет', `<input class="field" id="gq" type="search" data-inp="ui" data-key="gq" value="${esc(q)}" placeholder="напр. мат">`)}
    ${fld('Вид оценка', uiSelect('gtype', 'gtype', [['', 'Всички видове'], ...GRADE_TYPES.map((t) => [t, t])], type))}
    ${fld('Подреди', uiSelect('gsort', 'gsort', [['plan', 'Учебен план'], ['name', 'Име'], ['avg-desc', 'Най-висок среден'], ['avg-asc', 'Най-нисък среден'], ['count', 'Брой оценки']], sort))}
  </div>
  <p class="hint">Цветна точка в ъгъла: оценка от последните 7 дни. Срочната е предложение: среден 5,50 се закръгля до 6.</p>
  ${table}
  <div class="grid3">
    ${card('Разпределение', bars(dist))}
    ${card('Какво ми трябва?', `<div class="toolbar toolbar--tight">${fld('Предмет', uiSelect('need-sub', 'needSub', subjectOptions(undefined, ''), needSub))}${fld('Цел', uiSelect('need-target', 'needTarget', [[6, 'Отличен 6'], [5, 'Много добър 5'], [4, 'Добър 4'], [3, 'Среден 3']], needTarget))}</div><p class="answer">${needText(st.id, needSub, needTarget)}</p>`)}
    ${card('Ако получа…', `<p class="muted">Добави въображаема оценка и виж средния. Не се записва никъде.</p><div class="toolbar toolbar--tight">${fld('Предмет', uiSelect('sim-sub', 'simSub', subjectOptions(undefined, ''), ui('simSub', 'mat')))}</div><div class="gradepick">${[2, 3, 4, 5, 6].map((v) => `<button type="button" class="gr g${v}" data-act="sim-add" data-v="${v}" aria-label="Добави въображаема ${v}">${v}</button>`).join('')}</div>${simCount ? `<button type="button" class="btn btn--small" data-act="sim-clear">Махни въображаемите (${simCount})</button>` : ''}`)}
  </div>`;
}

function needText(sid, sub, target) {
  const list = gradesOf(sid, sub).map((g) => g.v);
  const sum = list.reduce((s, v) => s + v, 0);
  const n = list.length;
  const need = target - 0.5;
  const cur = n ? sum / n : null;
  if (cur != null && termGrade(cur) >= target) return `Вече си там: средният ти е <b>${fmtAvg(cur)}</b>. Пази го.`;
  const k6 = Math.max(1, Math.ceil((need * n - sum) / (6 - need) - 1e-9));
  const k5 = target <= 5 ? Math.max(1, Math.ceil((need * n - sum) / (5 - need) - 1e-9)) : null;
  return `Сега: <b>${fmtAvg(cur)}</b>. Трябва ти среден поне ${fmtAvg(need)}. Това са <b>${plural(k6, 'шестица', 'шестици')}</b> подред${k5 ? ` или ${plural(k5, 'петица', 'петици')}` : ''}.`;
}

ACT['sim-add'] = (el) => {
  const sub = ui('simSub', 'mat');
  const sim = ui('sim', {});
  (sim[sub] ??= []).push(Number(el.dataset.v));
  rerender();
};
ACT['sim-clear'] = () => { UI.sim = {}; rerender(); };
ACT['grades-csv'] = () => {
  const st = me();
  const rows = [['Предмет', 'Оценки', 'Среден', 'Срочна'], ...gradedSubjects().map((s) => { const a = subjectAvg(st.id, s.id); return [s.name, gradesOf(st.id, s.id).map((g) => g.v).join(' '), fmtAvg(a), termGrade(a) ?? '']; })];
  copyText(toCsv(rows), 'Оценките са копирани като CSV');
};
ACT['grade-info'] = (el) => {
  const g = S.grades.find((x) => x.id === el.dataset.id);
  if (!g) return;
  const canDelete = isRole('teacher') && teacherSubs().includes(g.sub);
  modal(`${g.v} · ${GRADE_WORD[g.v]}`, `<div class="gr gr--xl g${g.v}" aria-hidden="true">${g.v}</div><dl class="dl"><dt>Ученик</dt><dd>${esc(student(g.s).name)}</dd><dt>Предмет</dt><dd>${esc(subj(g.sub).name)}</dd><dt>Вид</dt><dd>${esc(g.type)}</dd><dt>Дата</dt><dd>${fmtDate(g.date, { wd: true, year: true })}</dd><dt>Учител</dt><dd>${esc(person(g.t).name)}</dd>${g.note ? `<dt>Бележка</dt><dd>${esc(g.note)}</dd>` : ''}</dl>${canDelete ? `<button type="button" class="btn btn--danger" data-act="grade-del" data-id="${g.id}">Изтрий оценката</button>` : ''}`);
};
ACT['grade-del'] = (el) => {
  const i = S.grades.findIndex((g) => g.id === el.dataset.id);
  if (i < 0) return;
  const [g] = S.grades.splice(i, 1);
  save();
  closeModal();
  rerender();
  toast(`Изтрита ${g.v} на ${student(g.s).first}`, { undo: () => { S.grades.splice(i, 0, g); save(); rerender(); } });
};

/* ---------- Отсъствия ---------- */
function excuseTable(list) {
  return `<div class="tbl"><table class="table"><thead><tr><th scope="col">Ученик</th><th scope="col">Дата</th><th scope="col">Причина</th><th scope="col"><span class="sr-only">Действия</span></th></tr></thead><tbody>${list.map((a) => `<tr><td data-label="Ученик"><b>${esc(student(a.s).name)}</b><small class="muted">${esc(subj(a.sub).short)}, ${a.per}. час</small></td><td data-label="Дата" class="mono">${fmtDate(a.date)}</td><td data-label="Причина">${esc(a.req.reason)}${a.req.note ? `<small class="muted">${esc(a.req.note)}</small>` : ''}</td><td><div class="row row--tight"><button type="button" class="btn btn--small btn--ok" data-act="ex-ok" data-id="${a.id}">Извини</button><button type="button" class="btn btn--small" data-act="ex-no" data-id="${a.id}">Откажи</button></div></td></tr>`).join('')}</tbody></table></div>`;
}

function absTeacher() {
  const pending = S.absences.filter((a) => a.req?.status === 'pending');
  const rows = S.students.map((st) => ({ st, t: absTotals(st.id) })).sort((x, y) => y.t.unexcused - x.t.unexcused);
  return `${head('Отсъствия на 10 Б', `Закъснение = ${S.prefs.lateRule === 2 ? '½' : '⅓'} неизвинено · предупреждение от ${S.prefs.warnAt} неизвинени`, `<button type="button" class="btn" data-act="abs-csv">Копирай като CSV</button>`)}
  ${card(`Бележки за одобрение (${pending.length})`, pending.length ? excuseTable(pending) : empty('Няма чакащи бележки.'))}
  ${card('По ученици', `<div class="tbl"><table class="table"><thead><tr><th scope="col">№</th><th scope="col">Ученик</th><th scope="col">Извинени</th><th scope="col">Неизвинени</th><th scope="col">Закъснения</th><th scope="col">Общо неизвинени</th></tr></thead><tbody>${rows.map(({ st, t }) => `<tr class="${t.unexcused >= S.prefs.warnAt ? 'is-alarm' : ''}"><td class="mono">${st.num}</td><td><b>${esc(st.name)}</b></td><td class="mono num">${t.e}</td><td class="mono num">${t.u}</td><td class="mono num">${t.l}</td><td class="mono num"><b>${t.text}</b>${t.unexcused >= S.prefs.warnAt ? ' <span class="pill pill--bad">праг</span>' : ''}</td></tr>`).join('')}</tbody></table></div>`)}`;
}

function otsastviya() {
  if (isRole('teacher')) return absTeacher();
  const st = me();
  const t = absTotals(st.id);
  const kind = ui('ak', '');
  const sub = ui('asub', '');
  let list = t.list.slice().sort((a, b) => b.date.localeCompare(a.date) || b.per - a.per);
  if (kind) list = list.filter((a) => a.kind === kind);
  if (sub) list = list.filter((a) => a.sub === sub);
  const months = [[8, 'Септември'], [9, 'Октомври'], [10, 'Ноември'], [11, 'Декември']];
  const perMonth = months.map(([m, label]) => ({ label, value: t.list.filter((a) => parseIso(a.date).getMonth() === m).length, cls: 'fill-ink' }));
  const bySub = {};
  t.list.forEach((a) => { bySub[a.sub] = (bySub[a.sub] ?? 0) + 1; });
  const topSubs = Object.entries(bySub).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, value]) => ({ label: esc(subj(id).short), value, cls: 'fill-accent' }));
  const parent = isRole('parent');
  const status = (a) => {
    if (a.kind !== 'u') return '';
    if (a.req?.status === 'pending') return pill('Чака одобрение', 'pill--hl');
    if (a.req?.status === 'rejected') return `${pill('Отказана', 'pill--bad')}${parent ? ` <button type="button" class="btn btn--small" data-act="excuse" data-id="${a.id}">Нова бележка</button>` : ''}`;
    return parent ? `<button type="button" class="btn btn--small" data-act="excuse" data-id="${a.id}">Подай бележка</button>` : '<small class="muted">Родителят може да подаде бележка</small>';
  };
  return `${head('Отсъствия', `${esc(st.name)} · първи срок`, `<button type="button" class="btn" data-act="abs-csv">Копирай като CSV</button>`)}
  <div class="tiles">
    <div class="tile${t.unexcused >= S.prefs.warnAt ? ' tile--alarm' : ''}"><span class="tile__label">Общо неизвинени</span><span class="tile__big">${t.text}</span><span class="tile__foot">${t.u} неизвинени + ${t.l} закъснения × ${S.prefs.lateRule === 2 ? '½' : '⅓'}</span></div>
    <div class="tile"><span class="tile__label">Извинени</span><span class="tile__big">${t.e}</span><span class="tile__foot">с документ</span></div>
    <div class="tile"><span class="tile__label">Закъснения</span><span class="tile__big">${t.l}</span><span class="tile__foot">правилото се сменя в Настройки</span></div>
  </div>
  ${t.unexcused >= S.prefs.warnAt ? `<div class="banner banner--bad">Неизвинените (${t.text}) достигнаха прага от ${S.prefs.warnAt}. Класният ръководител уведомява родителите.</div>` : ''}
  <div class="toolbar">
    ${fld('Вид', uiSelect('ak', 'ak', [['', 'Всички'], ['u', 'Неизвинени'], ['e', 'Извинени'], ['l', 'Закъснения']], kind))}
    ${fld('Предмет', uiSelect('asub', 'asub', subjectOptions(S.subjects), sub))}
  </div>
  ${list.length ? `<div class="tbl"><table class="table"><thead><tr><th scope="col">Дата</th><th scope="col">Час</th><th scope="col">Предмет</th><th scope="col">Вид</th><th scope="col">Бележка</th></tr></thead><tbody>${list.map((a) => `<tr><td data-label="Дата" class="mono">${fmtDate(a.date, { wd: true })}</td><td data-label="Час" class="mono">${a.per}.</td><td data-label="Предмет">${esc(subj(a.sub).name)}</td><td data-label="Вид">${pill(ABS_WORD[a.kind], a.kind === 'u' ? 'pill--bad' : a.kind === 'l' ? 'pill--hot' : 'pill--ok')}</td><td data-label="Бележка">${status(a) || '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div>` : empty('Няма отсъствия по тези филтри.')}
  <div class="grid2">${card('По месеци', bars(perMonth))}${card('Най-много по предмет', topSubs.length ? bars(topSubs) : empty('Няма.'))}</div>`;
}

ACT.excuse = (el) => {
  const a = S.absences.find((x) => x.id === el.dataset.id);
  if (!a) return;
  modal('Бележка за извиняване', `<p>${esc(subj(a.sub).name)}, ${a.per}. час, ${fmtDate(a.date, { wd: true })}</p><form class="form" data-sub="excuse" data-id="${a.id}">${fld('Причина', `<select class="field" name="reason" id="ex-reason">${opts([['Медицинска бележка', 'Медицинска бележка'], ['Заявление от родител', 'Заявление от родител'], ['Участие в състезание', 'Участие в състезание'], ['Друго', 'Друго']], '')}</select>`)}${fld('Бележка към класния', '<textarea class="field" name="note" id="ex-note" rows="3" maxlength="300" placeholder="По желание"></textarea>')}<label class="check"><input type="checkbox" name="day" id="ex-day" checked><span>Всички неизвинени от същия ден</span></label><button class="btn btn--primary" type="submit">Изпрати на класния</button></form>`);
};
SUB.excuse = (form, data) => {
  const a = S.absences.find((x) => x.id === form.dataset.id);
  const targets = data.get('day') ? S.absences.filter((x) => x.s === a.s && x.date === a.date && x.kind === 'u') : [a];
  targets.forEach((x) => { x.req = { reason: data.get('reason'), note: String(data.get('note') ?? '').trim(), status: 'pending', date: todayIso() }; });
  save();
  closeModal();
  rerender();
  toast(`Изпратено: ${plural(targets.length, 'отсъствие', 'отсъствия')} чакат класния ръководител`);
};
function decide(el, ok) {
  const a = S.absences.find((x) => x.id === el.dataset.id);
  if (!a?.req) return;
  a.req.status = ok ? 'approved' : 'rejected';
  if (ok) a.kind = 'e';
  save();
  rerender();
  toast(ok ? `Извинено за ${student(a.s).first}` : `Бележката на ${student(a.s).first} е отказана`);
}
ACT['ex-ok'] = (el) => decide(el, true);
ACT['ex-no'] = (el) => decide(el, false);
ACT['abs-csv'] = () => {
  const list = isRole('teacher') ? S.absences : S.absences.filter((a) => a.s === S.me);
  const rows = [['Ученик', 'Дата', 'Час', 'Предмет', 'Вид'], ...list.slice().sort(byDate).map((a) => [student(a.s).name, a.date, a.per, subj(a.sub).name, ABS_WORD[a.kind]])];
  copyText(toCsv(rows), 'Отсъствията са копирани като CSV');
};

/* ---------- Програма ---------- */
function programa() {
  const slots = bells();
  const now = nowState();
  const todayWd = schoolDay(todayIso());
  const day = Number(ui('pday', todayWd >= 0 ? todayWd : 0));
  const hours = {};
  S.timetable.flat().forEach((id) => { hours[id] = (hours[id] ?? 0) + 1; });
  const grid = `<div class="tbl only-wide"><table class="table tt"><thead><tr><th scope="col">Час</th>${DAYS.map((d, i) => `<th scope="col" class="${i === todayWd ? 'is-today' : ''}">${d}${i === todayWd ? ' · днес' : ''}</th>`).join('')}</tr></thead><tbody>${slots.map((slot, p) => `<tr><th scope="row"><b>${p + 1}.</b><small class="mono">${hm(slot.start)}–${hm(slot.end)}</small></th>${S.timetable.map((d, i) => {
    const sid = d[p];
    if (!sid) return '<td class="tt__empty"></td>';
    const cur = now.kind === 'lesson' && i === todayWd && now.n === p + 1;
    const mine = isRole('teacher') && teacherSubs().includes(sid);
    return `<td><button type="button" class="tt__cell${cur ? ' is-now' : ''}${mine ? ' is-mine' : ''}" data-act="lesson-info" data-day="${i}" data-per="${p}"><b>${esc(subj(sid).short)}</b><small>${esc(subj(sid).room)}</small></button></td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `${head('Програма', `${SCHOOL.cls} · ${plural(S.timetable.flat().length, 'час', 'часа')} седмично · ${esc(nowStateText())}`)}
  ${grid}
  <div class="only-narrow">${seg('pday', DAYS.map((d, i) => [i, d.slice(0, 3)]), day)}${card(DAYS[day], dayLessons(day))}</div>
  <div class="grid2">
    ${card('Звънец', `<ol class="bell">${slots.map((s) => `<li><b>${s.n}. час</b><span class="mono">${hm(s.start)} – ${hm(s.end)}</span></li>`).join('')}</ol><p class="muted">Начало ${S.prefs.dayStart}, часове по ${S.prefs.lessonMin} мин, голямо междучасие след 3-ия час. Сменя се в ${link('nastroyki', 'Настройки')}</p>`)}
    ${card('Часове седмично', bars(Object.entries(hours).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ label: esc(subj(id).short), value: n, cls: 'fill-accent' }))))}
  </div>`;
}
const nowStateText = () => {
  const n = nowState();
  return n.kind === 'lesson' ? `сега: ${n.n}. час, ${subj(n.sub).short}` : n.kind === 'break' ? 'сега: междучасие' : 'няма час в момента';
};
ACT['lesson-info'] = (el) => {
  const sid = S.timetable[el.dataset.day][el.dataset.per];
  const s = subj(sid);
  const slot = bells()[el.dataset.per];
  const today = todayIso();
  const hw = S.homework.find((h) => h.sub === sid && !S.hwDone[h.id] && h.due >= today);
  const test = S.tests.filter((t) => t.sub === sid && t.date >= today).sort(byDate)[0];
  modal(s.name, `<dl class="dl"><dt>Кога</dt><dd>${DAYS[el.dataset.day]}, ${Number(el.dataset.per) + 1}. час, ${hm(slot.start)}–${hm(slot.end)}</dd><dt>Учител</dt><dd>${esc(person(s.teacher).name)}</dd><dt>Кабинет</dt><dd>${esc(s.room)}</dd><dt>Следващо домашно</dt><dd>${hw ? `${esc(hw.title)} (до ${fmtDate(hw.due)})` : 'няма'}</dd><dt>Следващо контролно</dt><dd>${test ? `${esc(test.kind)}: ${esc(test.topic)}, ${fmtDate(test.date)}` : 'няма'}</dd></dl>`);
};

/* ---------- Домашни ---------- */
function domashni() {
  const f = ui('hf', 'open');
  const sub = ui('hsub', '');
  const today = todayIso();
  const state = (h) => (S.hwDone[h.id] ? 'done' : h.due < today ? 'late' : 'open');
  const counts = { open: 0, late: 0, done: 0, all: S.homework.length };
  S.homework.forEach((h) => { counts[state(h)] += 1; });
  let list = S.homework.filter((h) => f === 'all' || state(h) === f);
  if (sub) list = list.filter((h) => h.sub === sub);
  list.sort((a, b) => (f === 'done' ? b.due.localeCompare(a.due) : a.due.localeCompare(b.due)));
  const mon = mondayOf(today);
  const week = S.homework.filter((h) => h.due >= mon && h.due <= addDays(mon, 6));
  const weekDone = week.filter((h) => S.hwDone[h.id]).length;
  const teacher = isRole('teacher');
  const form = teacher
    ? `<form class="form form--row" data-sub="hw-add">${fld('Предмет', `<select class="field" name="sub" id="hw-sub">${opts(teacherSubs().filter((id) => subj(id).graded).map((id) => [id, subj(id).name]), '')}</select>`)}${fld('Задача', '<input class="field" name="title" id="hw-title" required maxlength="140" placeholder="напр. Задачи 1–5 от стр. 30">', 'fld--grow')}${fld('Срок', `<input class="field" type="date" name="due" id="hw-due" required value="${addDays(today, 7)}">`)}<button class="btn btn--primary" type="submit">Задай на 10 Б</button></form>`
    : isRole('student', 'parent') ? `<form class="form form--row" data-sub="hw-add">${fld('Лична задача', '<input class="field" name="title" id="hw-title" required maxlength="140" placeholder="напр. Да преговоря химията">', 'fld--grow')}${fld('Срок', `<input class="field" type="date" name="due" id="hw-due" required value="${addDays(today, 2)}">`)}<button class="btn btn--primary" type="submit">Добави</button></form>` : '';
  return `${head('Домашни', `${counts.open} за правене · ${counts.late} просрочени · ${counts.done} готови`)}
  ${week.length ? `<div class="progress"><span class="progress__label">Тази седмица: ${weekDone} от ${week.length} готови</span><span class="progress__track"><span class="progress__fill" style="width:${(weekDone / week.length) * 100}%"></span></span></div>` : ''}
  ${form ? card(teacher ? 'Задай домашно' : 'Нова лична задача', form) : ''}
  <div class="toolbar">${seg('hf', [['open', `Предстоящи ${counts.open}`], ['late', `Просрочени ${counts.late}`], ['done', `Готови ${counts.done}`], ['all', `Всички ${counts.all}`]], f)}${fld('Предмет', uiSelect('hsub', 'hsub', subjectOptions(), sub))}</div>
  ${hwList(list)}`;
}
SUB['hw-add'] = (form, data) => {
  const title = String(data.get('title') ?? '').trim();
  const due = String(data.get('due') ?? '');
  if (!title || !due) return toast('Попълнете задача и срок');
  const teacher = isRole('teacher');
  S.homework.push({ id: uid(), sub: teacher ? data.get('sub') : '', title, given: todayIso(), due, personal: !teacher });
  save();
  rerender();
  toast(teacher ? 'Домашното е зададено на 10 Б' : 'Личната задача е добавена');
};

/* ---------- Контролни ---------- */
function kontrolni() {
  const today = todayIso();
  const future = S.tests.filter((t) => t.date >= today).sort(byDate);
  const past = S.tests.filter((t) => t.date < today).sort(byDate).reverse();
  const next = future[0];
  const perDay = {};
  future.forEach((t) => { (perDay[t.date] ??= []).push(t); });
  const clashes = Object.entries(perDay).filter(([, l]) => l.length > 1);
  const form = isRole('teacher') ? card('Насрочи контролно', `<form class="form form--row" data-sub="test-add">${fld('Предмет', `<select class="field" name="sub" id="ts-sub">${opts(teacherSubs().filter((id) => subj(id).graded).map((id) => [id, subj(id).name]), '')}</select>`)}${fld('Вид', `<select class="field" name="kind" id="ts-kind">${opts([['Контролно', 'Контролно'], ['Тест', 'Тест'], ['Класна работа', 'Класна работа']], '')}</select>`)}${fld('Тема', '<input class="field" name="topic" id="ts-topic" required maxlength="80">', 'fld--grow')}${fld('Дата', `<input class="field" type="date" name="date" id="ts-date" required min="${today}" value="${addDays(today, 7)}">`)}<button class="btn btn--primary" type="submit">Насрочи</button></form>`) : '';
  return `${head('Контролни', `${future.length} предстоят · ${past.length} минаха`)}
  ${next ? `<div class="hero-test"><span class="hero-test__days">${Math.max(0, daysDiff(today, next.date))}</span><div><p class="hero-test__label">${daysDiff(today, next.date) === 0 ? 'Днес е' : 'дни до'}</p><p class="hero-test__title">${esc(subj(next.sub).name)}</p><p>${esc(next.kind)}: ${esc(next.topic)} · ${fmtDate(next.date, { wd: true })}</p></div></div>` : ''}
  ${clashes.map(([d, l]) => `<div class="banner">На ${fmtDate(d, { wd: true })} има ${l.length} изпитвания: ${l.map((t) => esc(subj(t.sub).short)).join(' и ')}. Планирай преговора по-рано.</div>`).join('')}
  ${form}
  <div class="grid2">${card('Предстоящи', testsList(future))}${card('Минали', testsList(past))}</div>`;
}
SUB['test-add'] = (form, data) => {
  const t = { id: uid(), sub: data.get('sub'), date: data.get('date'), kind: data.get('kind'), topic: String(data.get('topic')).trim() };
  if (!t.topic || !t.date) return toast('Попълнете тема и дата');
  const same = S.tests.filter((x) => x.date === t.date).length;
  S.tests.push(t);
  save();
  rerender();
  toast(same ? `Насрочено. Внимание: този ден вече има ${same} изпитване` : 'Контролното е насрочено и е в календара');
};

/* ---------- Календар ---------- */
const CAL_KINDS = [['test', 'Контролни'], ['hw', 'Домашни'], ['hol', 'Празници'], ['own', 'Мои']];
function eventsOn(iso) {
  const out = [];
  S.tests.filter((t) => t.date === iso).forEach((t) => out.push({ kind: 'test', text: `${subj(t.sub).short}: ${t.kind}`, long: `${subj(t.sub).name}: ${t.kind}, ${t.topic}` }));
  S.homework.filter((h) => h.due === iso).forEach((h) => out.push({ kind: 'hw', text: `${h.sub ? subj(h.sub).short : 'Лично'}: домашно`, long: h.title }));
  HOLIDAYS.filter((h) => iso >= h.from && iso <= h.to).forEach((h) => out.push({ kind: 'hol', text: h.title, long: h.title }));
  S.events.filter((e) => e.date === iso).forEach((e) => out.push({ kind: 'own', text: e.title, long: e.title, id: e.id }));
  return out;
}
function kalendar() {
  const today = todayIso();
  const month = ui('calM', today.slice(0, 7));
  const picked = ui('calD', today);
  const filt = ui('calF', { test: true, hw: true, hol: true, own: true });
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1, 12);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(y, m, 0).getDate();
  let cells = '';
  for (let i = 0; i < lead; i += 1) cells += '<div class="cal__blank"></div>';
  for (let d = 1; d <= count; d += 1) {
    const iso = toIso(new Date(y, m - 1, d, 12));
    const ev = eventsOn(iso).filter((e) => filt[e.kind]);
    const wk = new Date(y, m - 1, d).getDay();
    cells += `<button type="button" class="cal__day${iso === today ? ' is-today' : ''}${iso === picked ? ' is-picked' : ''}${wk === 0 || wk === 6 ? ' is-weekend' : ''}" data-act="cal-day" data-d="${iso}" aria-label="${d} ${MONTHS[m - 1]}, ${plural(ev.length, 'събитие', 'събития')}"><span class="cal__num">${d}</span>${ev.slice(0, 3).map((e) => `<span class="cal__ev ev-${e.kind}">${esc(e.text)}</span>`).join('')}${ev.length > 3 ? `<span class="cal__more">+${ev.length - 3}</span>` : ''}</button>`;
  }
  const dayEv = eventsOn(picked);
  return `${head('Календар', `${MONTHS[m - 1]} ${y}`, `<div class="row row--tight"><button type="button" class="btn" data-act="cal-move" data-n="-1" aria-label="Предишен месец">←</button><button type="button" class="btn" data-act="cal-today">Днес</button><button type="button" class="btn" data-act="cal-move" data-n="1" aria-label="Следващ месец">→</button></div>`)}
  <div class="legend">${CAL_KINDS.map(([k, l]) => `<label class="check check--chip ev-${k}"><input type="checkbox" data-chg="cal-f" data-k="${k}"${filt[k] ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>
  <div class="calwrap">
    <div class="cal"><div class="cal__wd">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд'].map((d) => `<span>${d}</span>`).join('')}</div><div class="cal__grid">${cells}</div></div>
    ${card(fmtDate(picked, { wd: true, year: true }), `${dayEv.length ? `<ul class="list">${dayEv.map((e) => `<li class="list__row"><span class="dot ev-${e.kind}" aria-hidden="true"></span><span class="list__text">${esc(e.long)}</span>${e.id ? `<button type="button" class="iconbtn" data-act="ev-del" data-id="${e.id}" aria-label="Изтрий">✕</button>` : ''}</li>`).join('')}</ul>` : empty('Нищо за този ден.')}<form class="form form--row" data-sub="ev-add">${fld('Мое събитие', '<input class="field" name="title" id="ev-title" required maxlength="60" placeholder="напр. Тренировка 17:00">', 'fld--grow')}<button class="btn btn--primary" type="submit">Добави</button></form>`, { cls: 'calside' })}
  </div>`;
}
ACT['cal-day'] = (el) => { UI.calD = el.dataset.d; rerender(); };
ACT['cal-move'] = (el) => {
  const [y, m] = ui('calM', todayIso().slice(0, 7)).split('-').map(Number);
  const d = new Date(y, m - 1 + Number(el.dataset.n), 1, 12);
  UI.calM = toIso(d).slice(0, 7);
  rerender();
};
ACT['cal-today'] = () => { UI.calM = todayIso().slice(0, 7); UI.calD = todayIso(); rerender(); };
CHG['cal-f'] = (el) => { ui('calF', {})[el.dataset.k] = el.checked; rerender(); };
SUB['ev-add'] = (form, data) => {
  const title = String(data.get('title') ?? '').trim();
  if (!title) return;
  S.events.push({ id: uid(), date: ui('calD', todayIso()), title });
  save();
  rerender();
  toast('Събитието е добавено');
};
ACT['ev-del'] = (el) => {
  const i = S.events.findIndex((e) => e.id === el.dataset.id);
  const [e] = S.events.splice(i, 1);
  save();
  rerender();
  toast('Събитието е изтрито', { undo: () => { S.events.splice(i, 0, e); save(); rerender(); } });
};

/* ---------- Съобщения ---------- */
function saobshteniya() {
  const f = ui('mf', 'in');
  const q = norm(ui('mq', ''));
  let list = S.messages.filter((m) => (f === 'star' ? m.star : m.folder === f));
  if (q) list = list.filter((m) => norm(`${m.subj} ${m.body} ${person(m.from).name} ${person(m.to).name}`).includes(q));
  list.sort((a, b) => b.date.localeCompare(a.date));
  const open = S.messages.find((m) => m.id === UI.mo);
  const unread = S.messages.filter((m) => m.folder === 'in' && !m.read).length;
  const who = (m) => (m.folder === 'out' ? `до ${person(m.to).name}` : person(m.from).name);
  return `${head('Съобщения', `${plural(unread, 'непрочетено', 'непрочетени')}`, '<button type="button" class="btn btn--primary" data-act="msg-new">Ново съобщение</button>')}
  <div class="toolbar">${seg('mf', [['in', `Входящи ${S.messages.filter((m) => m.folder === 'in').length}`], ['out', 'Изпратени'], ['star', 'Със звезда']], f)}${fld('Търси', `<input class="field" type="search" id="mq" data-inp="ui" data-key="mq" value="${esc(UI.mq ?? '')}" placeholder="тема, текст, име">`, 'fld--grow')}</div>
  <div class="mail${open ? ' has-open' : ''}">
    <ul class="mail__list">${list.length ? list.map((m) => `<li><button type="button" class="mrow${m.read ? '' : ' is-unread'}${open?.id === m.id ? ' is-open' : ''}" data-act="msg-open" data-id="${m.id}"><span class="mrow__who">${esc(who(m))}</span><span class="mrow__subj">${m.star ? '★ ' : ''}${esc(m.subj)}</span><span class="mrow__date mono">${fmtDate(m.date)}</span></button></li>`).join('') : `<li>${empty('Няма съобщения тук.')}</li>`}</ul>
    <div class="mail__pane">${open ? `<article class="letter"><button type="button" class="btn btn--small only-narrow" data-act="msg-back">← Назад</button><h2 class="letter__subj">${esc(open.subj)}</h2><p class="letter__meta">${open.folder === 'out' ? `До: <b>${esc(person(open.to).name)}</b>` : `От: <b>${esc(person(open.from).name)}</b> · ${esc(person(open.from).role)}`} · ${fmtDate(open.date, { wd: true, year: true })}</p><div class="letter__body">${esc(open.body).replace(/\n/g, '<br>')}</div><div class="row"><button type="button" class="btn btn--primary" data-act="msg-reply" data-id="${open.id}">Отговори</button><button type="button" class="btn" data-act="msg-star" data-id="${open.id}" aria-pressed="${open.star}">${open.star ? '★ Със звезда' : '☆ Звезда'}</button>${open.folder === 'in' ? `<button type="button" class="btn" data-act="msg-unread" data-id="${open.id}">Непрочетено</button>` : ''}<button type="button" class="btn btn--danger" data-act="msg-del" data-id="${open.id}">Изтрий</button></div></article>` : '<p class="empty">Изберете съобщение.</p>'}</div>
  </div>`;
}
function composeForm(to = '', subject = '', body = '') {
  const people = [...S.teachers.map((t) => [t.id, `${t.name} (${person(t.id).role})`]), ['dir', `${S.director} (Директор)`]];
  if (isRole('teacher', 'director')) people.unshift(['class', 'Родителите на 10 Б']);
  const list = people.filter(([id]) => id !== myId());
  modal('Ново съобщение', `<form class="form" data-sub="msg-send">${fld('До', `<select class="field" name="to" id="msg-to">${opts(list, to || list[0][0])}</select>`)}${fld('Тема', `<input class="field" name="subj" id="msg-subj" required maxlength="100" value="${esc(subject)}">`)}${fld('Текст', `<textarea class="field" name="body" id="msg-body" rows="6" required maxlength="2000">${esc(body)}</textarea>`)}<button class="btn btn--primary" type="submit">Изпрати</button></form>`, { onMount: (d) => d.querySelector(subject ? '#msg-body' : '#msg-subj').focus() });
}
ACT['msg-new'] = () => composeForm();
ACT['msg-open'] = (el) => {
  const m = S.messages.find((x) => x.id === el.dataset.id);
  m.read = true;
  UI.mo = m.id;
  save();
  rerender();
  document.dispatchEvent(new Event('notifs'));
};
ACT['msg-back'] = () => { UI.mo = null; rerender(); };
ACT['msg-reply'] = (el) => {
  const m = S.messages.find((x) => x.id === el.dataset.id);
  const to = m.folder === 'out' ? m.to : m.from;
  composeForm(to, m.subj.startsWith('Отг: ') ? m.subj : `Отг: ${m.subj}`, `\n\n— ${person(m.from).name}, ${fmtDate(m.date)}:\n${m.body}`);
};
ACT['msg-star'] = (el) => { const m = S.messages.find((x) => x.id === el.dataset.id); m.star = !m.star; save(); rerender(); };
ACT['msg-unread'] = (el) => { const m = S.messages.find((x) => x.id === el.dataset.id); m.read = false; UI.mo = null; save(); rerender(); document.dispatchEvent(new Event('notifs')); };
ACT['msg-del'] = (el) => {
  const i = S.messages.findIndex((x) => x.id === el.dataset.id);
  const [m] = S.messages.splice(i, 1);
  UI.mo = null;
  save();
  rerender();
  toast('Съобщението е изтрито', { undo: () => { S.messages.splice(i, 0, m); save(); rerender(); } });
};
SUB['msg-send'] = (form, data) => {
  const msg = { id: uid(), folder: 'out', from: 'me', to: data.get('to'), subj: String(data.get('subj')).trim(), body: String(data.get('body')).trim(), date: todayIso(), read: true, star: false };
  if (!msg.subj || !msg.body) return toast('Попълнете тема и текст');
  S.messages.push(msg);
  save();
  closeModal();
  UI.mf = 'out';
  UI.mo = msg.id;
  rerender();
  toast(`Изпратено до ${person(msg.to).name}`);
  // В демото получателят отговаря автоматично след няколко секунди.
  if (msg.to !== 'class') {
    window.setTimeout(() => {
      S.messages.push({ id: uid(), folder: 'in', from: msg.to, to: 'me', subj: `Отг: ${msg.subj}`, body: 'Благодаря, получих съобщението. Ще отговоря подробно до края на деня.\n\n(Автоматичен отговор в демото.)', date: todayIso(), read: false, star: false });
      notify(`Отговор от ${person(msg.to).name}: ${msg.subj}`, 'saobshteniya');
      if (location.hash === '#saobshteniya') rerender();
    }, 4000);
  }
};

/* ---------- Обяви ---------- */
const TAGS = ['Клас', 'Училище', 'Състезания', 'Стол', 'Спорт'];
function obyavi() {
  const tag = ui('atag', '');
  const list = sortedAnn().filter((a) => !tag || a.tag === tag);
  const form = isRole('teacher', 'director') ? card('Публикувай обява', `<form class="form" data-sub="ann-add"><div class="form form--row">${fld('Заглавие', '<input class="field" name="title" id="an-title" required maxlength="90">', 'fld--grow')}${fld('Етикет', `<select class="field" name="tag" id="an-tag">${opts(TAGS.map((t) => [t, t]), isRole('teacher') ? 'Клас' : 'Училище')}</select>`)}</div>${fld('Текст', '<textarea class="field" name="body" id="an-body" rows="3" required maxlength="600"></textarea>')}<label class="check"><input type="checkbox" name="pin" id="an-pin"><span>Закачи най-отгоре</span></label><button class="btn btn--primary" type="submit">Публикувай</button></form>`) : '';
  return `${head('Обяви', `${S.announcements.length} обяви · ${S.announcements.filter((a) => a.pin).length} закачени`)}
  ${form}
  <div class="toolbar">${seg('atag', [['', 'Всички'], ...TAGS.map((t) => [t, t])], tag)}</div>
  <div class="anns">${list.length ? list.map((a) => annItem(a, true)).join('') : empty('Няма обяви с този етикет.')}</div>`;
}
SUB['ann-add'] = (form, data) => {
  S.announcements.push({ id: uid(), title: String(data.get('title')).trim(), body: String(data.get('body')).trim(), tag: data.get('tag'), pin: Boolean(data.get('pin')), date: todayIso(), by: myId() });
  save();
  rerender();
  toast('Обявата е публикувана и е в лентата горе');
  document.dispatchEvent(new Event('ticker'));
};
ACT['ann-del'] = (el) => {
  const i = S.announcements.findIndex((a) => a.id === el.dataset.id);
  const [a] = S.announcements.splice(i, 1);
  save();
  rerender();
  document.dispatchEvent(new Event('ticker'));
  toast('Обявата е изтрита', { undo: () => { S.announcements.splice(i, 0, a); save(); rerender(); document.dispatchEvent(new Event('ticker')); } });
};

/* ---------- Отзиви ---------- */
const REMARK = { praise: ['Похвала', 'pill--ok'], remark: ['Забележка', 'pill--bad'], info: ['Информация', 'pill--hl'] };
function otzivi() {
  const kind = ui('zk', '');
  const teacher = isRole('teacher');
  let list = teacher ? S.remarks.slice() : S.remarks.filter((r) => r.s === S.me);
  if (kind) list = list.filter((r) => r.kind === kind);
  list.sort((a, b) => b.date.localeCompare(a.date));
  const form = teacher ? card('Нов отзив', `<form class="form" data-sub="rem-add"><div class="form form--row">${fld('Ученик', `<select class="field" name="s" id="rm-s">${opts(S.students.map((s) => [s.id, `${s.num}. ${s.name}`]), '')}</select>`)}${fld('Вид', `<select class="field" name="kind" id="rm-kind">${opts(Object.entries(REMARK).map(([k, [l]]) => [k, l]), 'praise')}</select>`)}${fld('Предмет', `<select class="field" name="sub" id="rm-sub">${opts(teacherSubs().map((id) => [id, subj(id).name]), '')}</select>`)}</div>${fld('Текст', '<textarea class="field" name="text" id="rm-text" rows="2" required maxlength="300"></textarea>')}<button class="btn btn--primary" type="submit">Запиши</button></form>`) : '';
  return `${head('Отзиви', teacher ? 'Похвали, забележки и информация за 10 Б' : `${esc(me().name)} · ${list.filter((r) => !r.signed).length} неподписани`)}
  ${form}
  <div class="toolbar">${seg('zk', [['', 'Всички'], ...Object.entries(REMARK).map(([k, [l]]) => [k, l])], kind)}</div>
  ${list.length ? `<ul class="remarks">${list.map((r) => `<li class="remark remark--${r.kind}"><div class="remark__meta">${pill(REMARK[r.kind][0], REMARK[r.kind][1])}<span class="mono">${fmtDate(r.date, { wd: true })}</span><span>${esc(subj(r.sub).short)} · ${esc(person(r.by).name)}</span>${teacher ? `<b>${esc(student(r.s).name)}</b>` : ''}</div><p class="remark__text">${esc(r.text)}</p>${r.signed ? `<span class="signed">Подписано от родител${r.signedAt ? ` · ${fmtDate(r.signedAt)}` : ''}</span>` : isRole('parent') ? `<button type="button" class="btn btn--small btn--primary" data-act="rem-sign" data-id="${r.id}">Подпиши: запознат съм</button>` : '<span class="muted">Чака подпис от родител</span>'}</li>`).join('')}</ul>` : empty('Няма отзиви.')}`;
}
ACT['rem-sign'] = (el) => {
  const r = S.remarks.find((x) => x.id === el.dataset.id);
  r.signed = true;
  r.signedAt = todayIso();
  save();
  rerender();
  toast('Подписано. Класният ръководител вижда, че сте запознати.');
};
SUB['rem-add'] = (form, data) => {
  const text = String(data.get('text')).trim();
  if (!text) return;
  S.remarks.push({ id: uid(), s: data.get('s'), date: todayIso(), sub: data.get('sub'), kind: data.get('kind'), text, by: S.teacherMe, signed: false });
  save();
  rerender();
  toast(`Отзивът е записан за ${student(data.get('s')).first}`);
};

/* ---------- Клас ---------- */
function klas() {
  const q = norm(ui('cq', ''));
  const list = S.students.filter((s) => !q || norm(s.name).includes(q) || String(s.num) === q);
  const month = todayIso().slice(5, 7);
  const bdays = S.students.filter((s) => s.bday.slice(0, 2) === month).sort((a, b) => a.bday.localeCompare(b.bday));
  const ct = person(S.classTeacher);
  return `${head(`Клас ${SCHOOL.cls}`, `${SCHOOL.name} · ${S.students.length} ученици`)}
  <div class="grid2">
    ${card('Класен ръководител', `<p class="big-name">${esc(ct.name)}</p><p class="muted">${esc(ct.role)} · кабинет К1</p><button type="button" class="btn" data-act="msg-to" data-to="${S.classTeacher}">Пиши на класния</button>`)}
    ${card(`Рождени дни през ${MONTHS[Number(month) - 1]}`, bdays.length ? `<ul class="list">${bdays.map((s) => `<li class="list__row"><span class="datebox datebox--sm"><b>${Number(s.bday.slice(3))}</b></span><span class="list__text"><b>${esc(s.name)}</b><small>${s.id === S.me ? 'това си ти' : `№ ${s.num}`}</small></span></li>`).join('')}</ul>` : empty('Няма рождени дни този месец.'))}
  </div>
  ${card('Ученици', `${fld('Търси по име или номер', `<input class="field" type="search" id="cq" data-inp="ui" data-key="cq" value="${esc(UI.cq ?? '')}">`)}<ol class="roster">${list.map((s) => `<li class="roster__item${s.id === S.me && isRole('student', 'parent') ? ' is-me' : ''}"><span class="roster__num mono">${s.num}</span>${esc(s.name)}</li>`).join('')}</ol>${list.length ? '' : empty('Няма такъв ученик.')}`)}
  ${card('Учители', `<div class="tbl"><table class="table"><thead><tr><th scope="col">Предмет</th><th scope="col">Учител</th><th scope="col">Кабинет</th><th scope="col"><span class="sr-only">Съобщение</span></th></tr></thead><tbody>${S.subjects.map((s) => `<tr><td>${esc(s.name)}</td><td>${esc(person(s.teacher).name)}</td><td class="mono">${esc(s.room)}</td><td><button type="button" class="btn btn--small" data-act="msg-to" data-to="${s.teacher}">Пиши</button></td></tr>`).join('')}</tbody></table></div>`)}`;
}
ACT['msg-to'] = (el) => composeForm(el.dataset.to);

/* ---------- Статистика ---------- */
function statistika() {
  const st = me();
  const months = [[8, 'септ.'], [9, 'окт.'], [10, 'ноем.'], [11, 'дек.']];
  const monthAvg = (sid) => months.map(([m]) => avg(S.grades.filter((g) => (!sid || g.s === sid) && parseIso(g.date).getMonth() === m).map((g) => g.v)));
  const subs = gradedSubjects().map((s) => ({ s, mine: subjectAvg(st.id, s.id), cls: classSubjectAvg(s.id) })).filter((x) => x.mine != null);
  const sorted = subs.slice().sort((a, b) => b.mine - a.mine);
  const byType = GRADE_TYPES.map((t) => ({ label: t, list: gradesOf(st.id).filter((g) => g.type === t).map((g) => g.v) })).filter((x) => x.list.length);
  const rank = S.students.map((s) => overallAvg(s.id)).filter((a) => a != null).sort((a, b) => b - a);
  const mineAvg = overallAvg(st.id);
  const better = rank.filter((a) => a > mineAvg).length;
  return `${head('Статистика', `${esc(st.name)} спрямо класа`)}
  <div class="tiles">
    <div class="tile tile--grade g${termGrade(mineAvg)}"><span class="tile__label">Моят успех</span><span class="tile__big">${fmtAvg(mineAvg)}</span><span class="tile__foot">${wordFor(mineAvg)}</span></div>
    <div class="tile"><span class="tile__label">Среден за класа</span><span class="tile__big">${fmtAvg(classOverall())}</span><span class="tile__foot">${better === 0 ? 'Ти си с най-висок успех' : `${better} съученици са с по-висок`}</span></div>
    <div class="tile"><span class="tile__label">Най-силен</span><span class="tile__big tile__big--word">${esc(sorted[0]?.s.short ?? '—')}</span><span class="tile__foot">${fmtAvg(sorted[0]?.mine)}</span></div>
    <div class="tile"><span class="tile__label">За наваксване</span><span class="tile__big tile__big--word">${esc(sorted.at(-1)?.s.short ?? '—')}</span><span class="tile__foot">${fmtAvg(sorted.at(-1)?.mine)}</span></div>
  </div>
  ${card('Среден успех по месеци', `${lineChart(months.map(([, l]) => l), [{ cls: 'cls', points: monthAvg(null) }, { cls: 'me', points: monthAvg(st.id) }], 'Среден успех по месеци: аз и класът')}<p class="legend-line"><span class="key key--me"></span>${esc(st.first)} <span class="key key--cls"></span>Класът</p>`)}
  ${card('По предмети: аз и класът', `<ul class="duo">${subs.map((x) => `<li class="duo__row"><span class="duo__label">${esc(x.s.short)}</span><span class="duo__bars"><span class="duo__bar duo__bar--me" style="width:${((x.mine - 2) / 4) * 100}%"><b>${fmtAvg(x.mine)}</b></span><span class="duo__bar duo__bar--cls" style="width:${((x.cls - 2) / 4) * 100}%"><b>${fmtAvg(x.cls)}</b></span></span></li>`).join('')}</ul><p class="legend-line"><span class="key key--me"></span>${esc(st.first)} <span class="key key--cls"></span>Класът · скала от 2 до 6</p>`)}
  ${card('По вид изпитване', bars(byType.map((x) => ({ label: esc(x.label), value: avg(x.list) - 2, text: `${fmtAvg(avg(x.list))} · ${x.list.length} бр.`, cls: `g${termGrade(avg(x.list))}` })), 4))}`;
}

/* ---------- Дневник (учител) ---------- */
function dnevnik() {
  const subs = teacherSubs().filter((id) => subj(id).graded);
  const sub = ui('jsub', subs[0]);
  const a = classSubjectAvg(sub);
  const all = S.grades.filter((g) => g.sub === sub);
  const topics = S.topics.filter((p) => p.sub === sub).sort((x, y) => y.date.localeCompare(x.date));
  return `${head('Дневник', `${SCHOOL.cls} · ${esc(subj(sub).name)} · среден ${fmtAvg(a)}`, `<button type="button" class="btn" data-act="j-csv">Копирай като CSV</button>`)}
  <div class="toolbar">${seg('jsub', subs.map((id) => [id, subj(id).name]), sub)}</div>
  <p class="hint">Натиснете + до ученик, за да пишете оценка. Натиснете оценка, за да я видите или изтриете.</p>
  <div class="tbl"><table class="table jtable"><thead><tr><th scope="col">№</th><th scope="col">Ученик</th><th scope="col">Оценки</th><th scope="col">Среден</th><th scope="col">Срочна</th></tr></thead><tbody>${S.students.map((st) => {
    const gs = gradesOf(st.id, sub);
    const sa = avg(gs.map((g) => g.v));
    return `<tr><td class="mono">${st.num}</td><td><b>${esc(st.name)}</b></td><td><div class="chips">${gs.map((g) => chip(g)).join('')}<button type="button" class="gr gr--add" data-act="j-add" data-s="${st.id}" aria-label="Нова оценка за ${esc(st.name)}">+</button></div></td><td class="mono num">${fmtAvg(sa)}</td><td>${sa ? `<span class="gr gr--term g${termGrade(sa)}">${termGrade(sa)}</span>` : '—'}</td></tr>`;
  }).join('')}</tbody></table></div>
  <div class="grid2">
    ${card('Разпределение в класа', bars([6, 5, 4, 3, 2].map((v) => ({ label: `${v} ${GRADE_WORD[v]}`, value: all.filter((g) => g.v === v).length, cls: `g${v}` }))))}
    ${card('Теми на уроците', `<form class="form form--row" data-sub="topic-add">${fld('Дата', `<input class="field" type="date" name="date" id="tp-date" value="${todayIso()}" required>`)}${fld('Тема', '<input class="field" name="text" id="tp-text" required maxlength="120">', 'fld--grow')}<button class="btn btn--primary" type="submit">Запиши</button></form><ul class="list">${topics.map((p) => `<li class="list__row"><span class="mono">${fmtDate(p.date)}</span><span class="list__text">${esc(p.text)}</span></li>`).join('')}</ul>`)}
  </div>`;
}
ACT['j-add'] = (el) => {
  const st = student(el.dataset.s);
  UI.jStudent = st.id;
  modal(`Оценка за ${st.name}`, `<p>${esc(subj(ui('jsub', 'inf')).name)} · ${fmtDate(todayIso(), { wd: true })}</p>${fld('Вид', `<select class="field" id="j-type">${opts(GRADE_TYPES.map((t) => [t, t]), ui('jType', 'Устно'))}</select>`)}${fld('Бележка', '<input class="field" id="j-note" maxlength="140" placeholder="По желание">')}<div class="gradepick gradepick--big">${[2, 3, 4, 5, 6].map((v) => `<button type="button" class="gr g${v}" data-act="j-give" data-v="${v}">${v}<small>${GRADE_WORD[v]}</small></button>`).join('')}</div>`, { onMount: (d) => d.querySelector('#j-type').focus() });
};
ACT['j-give'] = (el) => {
  const type = document.getElementById('j-type').value;
  const note = document.getElementById('j-note').value.trim();
  const sub = ui('jsub', 'inf');
  UI.jType = type;
  const g = { id: uid(), s: UI.jStudent, sub, v: Number(el.dataset.v), type, date: todayIso(), t: S.teacherMe, note };
  S.grades.push(g);
  save();
  closeModal();
  rerender();
  toast(`${student(g.s).first}: ${g.v} ${GRADE_WORD[g.v]} по ${subj(sub).short}`, { undo: () => { S.grades = S.grades.filter((x) => x.id !== g.id); save(); rerender(); } });
};
SUB['topic-add'] = (form, data) => {
  S.topics.push({ id: uid(), date: data.get('date'), sub: ui('jsub', 'inf'), text: String(data.get('text')).trim() });
  save();
  rerender();
  toast('Темата е записана');
};
ACT['j-csv'] = () => {
  const sub = ui('jsub', 'inf');
  copyText(toCsv([['№', 'Ученик', 'Оценки', 'Среден'], ...S.students.map((st) => { const gs = gradesOf(st.id, sub); return [st.num, st.name, gs.map((g) => g.v).join(' '), fmtAvg(avg(gs.map((g) => g.v)))]; })]), 'Дневникът е копиран като CSV');
};

/* ---------- Присъствие (учител) ---------- */
function prisastvie() {
  const today = todayIso();
  const date = ui('rdate', today);
  const wd = schoolDay(date);
  const day = wd >= 0 ? S.timetable[wd] : [];
  const mineLessons = day.map((sid, i) => ({ sid, n: i + 1 })).filter((l) => teacherSubs().includes(l.sid));
  const lessonsList = (mineLessons.length ? mineLessons : day.map((sid, i) => ({ sid, n: i + 1 })));
  let per = Number(ui('rper', lessonsList[0]?.n ?? 1));
  if (!lessonsList.some((l) => l.n === per)) { per = lessonsList[0]?.n ?? 1; UI.rper = per; }
  const roll = ui('roll', {});
  const counts = { p: 0, a: 0, l: 0 };
  S.students.forEach((s) => { counts[roll[s.id] ?? 'p'] += 1; });
  const btn = (sid, v, label) => `<button type="button" class="seg__btn seg__btn--${v}" aria-pressed="${(roll[sid] ?? 'p') === v}" data-act="roll" data-s="${sid}" data-v="${v}">${label}</button>`;
  return `${head('Присъствие', `${fmtDate(date, { wd: true, year: true })} · ${counts.p} присъстват · ${counts.a} отсъстват · ${counts.l} закъснели`)}
  <div class="toolbar">
    ${fld('Дата', `<input class="field" type="date" id="rdate" data-chg="ui" data-key="rdate" value="${date}">`)}
    ${wd >= 0 ? fld('Час', uiSelect('rper', 'rper', lessonsList.map((l) => [l.n, `${l.n}. час · ${subj(l.sid).name}`]), per)) : ''}
    <button type="button" class="btn" data-act="roll-reset">Всички присъстват</button>
  </div>
  ${wd < 0 ? empty('Избраната дата е почивен ден.') : `<ol class="rolllist">${S.students.map((s) => `<li class="rollrow is-${roll[s.id] ?? 'p'}"><span class="mono roster__num">${s.num}</span><b class="rollrow__name">${esc(s.name)}</b><div class="seg">${btn(s.id, 'p', 'Тук')}${btn(s.id, 'a', 'Отсъства')}${btn(s.id, 'l', 'Закъснял')}</div></li>`).join('')}</ol><div class="sticky-save"><button type="button" class="btn btn--primary btn--big" data-act="roll-save">Запиши в дневника</button></div>`}`;
}
ACT.roll = (el) => { ui('roll', {})[el.dataset.s] = el.dataset.v; rerender(); };
ACT['roll-reset'] = () => { UI.roll = {}; rerender(); };
ACT['roll-save'] = () => {
  const date = ui('rdate', todayIso());
  const wd = schoolDay(date);
  const per = Number(ui('rper', 1));
  const sub = wd >= 0 ? S.timetable[wd][per - 1] : null;
  if (!sub) return toast('Изберете учебен ден и час');
  let added = 0;
  Object.entries(ui('roll', {})).forEach(([sid, v]) => {
    if (v === 'p') return;
    if (S.absences.some((a) => a.s === sid && a.date === date && a.per === per)) return;
    S.absences.push({ id: uid(), s: sid, date, per, sub, kind: v === 'a' ? 'u' : 'l', req: null });
    added += 1;
  });
  UI.roll = {};
  save();
  rerender();
  toast(added ? `Записани ${plural(added, 'отсъствие', 'отсъствия')} за ${per}. час` : 'Всички присъстват. Нищо за записване.');
};

/* ---------- Училище (директор) ---------- */
function schoolClasses() {
  const t = S.students.map((s) => absTotals(s.id));
  return S.classes.map((c) => (c.id === SCHOOL.classId ? { ...c, students: S.students.length, avg: classOverall(), absU: Math.round(t.reduce((s, x) => s + x.unexcused, 0)), absE: t.reduce((s, x) => s + x.e, 0), head: S.classTeacher } : c));
}
function uchilishte() {
  const sort = ui('csort', 'avg');
  const list = schoolClasses().sort(sort === 'avg' ? (a, b) => b.avg - a.avg : sort === 'abs' ? (a, b) => b.absU - a.absU : (a, b) => a.id.localeCompare(b.id, 'bg', { numeric: true }));
  return `${head('Училище', `${SCHOOL.name}, ${SCHOOL.town} · ${SCHOOL.year}`, `<button type="button" class="btn" data-act="school-csv">Копирай като CSV</button>`)}
  <div class="toolbar">${seg('csort', [['avg', 'По успех'], ['abs', 'По неизвинени'], ['name', 'По клас']], sort)}</div>
  <div class="tbl"><table class="table"><thead><tr><th scope="col">Място</th><th scope="col">Паралелка</th><th scope="col">Класен</th><th scope="col">Ученици</th><th scope="col">Среден успех</th><th scope="col">Неизвинени</th><th scope="col">Извинени</th></tr></thead><tbody>${list.map((c, i) => `<tr${c.id === SCHOOL.classId ? ' class="is-hl"' : ''}><td class="mono">${i + 1}</td><td><b>${esc(c.name)}</b></td><td>${esc(person(c.head).name)}</td><td class="mono num">${c.students}</td><td><span class="gr gr--sm g${termGrade(c.avg)}">${termGrade(c.avg)}</span> <span class="mono">${fmtAvg(c.avg)}</span></td><td class="mono num">${c.absU}</td><td class="mono num">${c.absE}</td></tr>`).join('')}</tbody></table></div>
  <div class="grid2">
    ${card('Среден успех по випуски', bars([8, 9, 10, 11, 12].map((g) => { const a = avg(list.filter((c) => c.id.startsWith(String(g))).map((c) => c.avg)); return { label: `${g} клас`, value: a - 2, text: fmtAvg(a), cls: `g${termGrade(a)}` }; }), 4))}
    ${card('Учители', `<ul class="list">${S.teachers.map((t) => `<li class="list__row"><span class="list__text"><b>${esc(t.name)}</b><small>${esc(person(t.id).role)}</small></span><button type="button" class="btn btn--small" data-act="msg-to" data-to="${t.id}">Пиши</button></li>`).join('')}</ul>`)}
  </div>`;
}
ACT['school-csv'] = () => copyText(toCsv([['Паралелка', 'Ученици', 'Среден успех', 'Неизвинени', 'Извинени'], ...schoolClasses().map((c) => [c.name, c.students, fmtAvg(c.avg), c.absU, c.absE])]), 'Таблицата е копирана като CSV');

/* ---------- Стол ---------- */
const PRICE = 3.2;
function stol() {
  const today = todayIso();
  const wd = schoolDay(today);
  const monday = wd >= 0 && wd < 4 ? mondayOf(today) : addDays(mondayOf(today), 7);
  const days = DAYS.map((name, i) => ({ name, date: addDays(monday, i), menu: S.menu[i] }));
  const signed = days.filter((d) => S.lunch[d.date]).length;
  const avoid = ui('allergen', '');
  const canSign = isRole('student', 'parent');
  return `${head('Стол', `Седмицата от ${fmtDate(monday)} · обяд ${PRICE.toFixed(2).replace('.', ',')} €`)}
  ${canSign ? `<div class="banner banner--plain">Записани за ${plural(signed, 'обяд', 'обяда')} · общо <b>${(signed * PRICE).toFixed(2).replace('.', ',')} €</b> за седмицата.</div>` : ''}
  <div class="toolbar">${fld('Скрий алерген', uiSelect('allergen', 'allergen', [['', 'Без филтър'], ...['глутен', 'мляко', 'яйца', 'риба', 'ядки'].map((a) => [a, a])], avoid))}</div>
  <div class="menu">${days.map((d) => {
    const bad = avoid && d.menu.allergens.includes(avoid);
    const past = d.date < today;
    return `<article class="dish${d.date === today ? ' is-today' : ''}${bad ? ' is-warn' : ''}"><header class="dish__head"><b>${d.name}</b><span class="mono">${fmtDate(d.date)}</span></header><dl class="dish__dl"><dt>Супа</dt><dd>${esc(d.menu.soup)}</dd><dt>Основно</dt><dd>${esc(d.menu.main)}</dd><dt>Десерт</dt><dd>${esc(d.menu.dessert)}</dd></dl><p class="dish__al">${d.menu.allergens.map((a) => pill(esc(a), a === avoid ? 'pill--bad' : '')).join(' ')}</p>${bad ? '<p class="dish__warn">Съдържа избрания алерген</p>' : ''}${canSign ? `<button type="button" class="btn${S.lunch[d.date] ? ' btn--ok' : ''}" data-act="lunch" data-d="${d.date}" aria-pressed="${Boolean(S.lunch[d.date])}"${past ? ' disabled' : ''}>${past ? 'Мина' : S.lunch[d.date] ? '✓ Записан' : 'Запиши ме'}</button>` : ''}</article>`;
  }).join('')}</div>`;
}
ACT.lunch = (el) => {
  S.lunch[el.dataset.d] = !S.lunch[el.dataset.d];
  save();
  rerender();
  toast(S.lunch[el.dataset.d] ? `Записан за обяд на ${fmtDate(el.dataset.d)}` : 'Записването е отказано');
};

/* ---------- Настройки ---------- */
export const ACCENTS = { blue: ['#2337ff', '#8a96ff', 'Синя химикалка'], red: ['#e0241a', '#ff7a66', 'Червен молив'], green: ['#0a8a3a', '#5be08a', 'Зелена дъска'], violet: ['#7a1fd6', '#c08bff', 'Лилав маркер'] };
function nastroyki() {
  const p = S.prefs;
  const radio = (key, value, label) => `<label class="check"><input type="radio" name="${key}" id="${key}-${value}" data-chg="pref" data-key="${key}" value="${value}"${String(p[key]) === String(value) ? ' checked' : ''}><span>${label}</span></label>`;
  return `${head('Настройки', 'Пазят се само в този браузър')}
  <div class="grid2">
    ${card('Роля в демото', `<p class="muted">Вижте дневника с очите на всеки.</p><div class="radios">${[['student', 'Ученик'], ['parent', 'Родител'], ['teacher', 'Учител'], ['director', 'Директор']].map(([v, l]) => `<label class="check"><input type="radio" name="role-r" id="role-${v}" data-chg="role" value="${v}"${S.role === v ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`)}
    ${card('Тема', `<div class="radios">${radio('theme', 'system', 'Като системата')}${radio('theme', 'light', 'Светла')}${radio('theme', 'dark', 'Тъмна')}</div><p class="fld__label">Цвят на акцента</p><div class="swatches">${Object.entries(ACCENTS).map(([k, [l, , name]]) => `<label class="swatch"><input type="radio" name="accent" id="accent-${k}" data-chg="pref" data-key="accent" value="${k}"${p.accent === k ? ' checked' : ''}><span class="swatch__dot" style="background:${l}"></span><span>${name}</span></label>`).join('')}</div>`)}
    ${card('Четене', `${fld(`Размер на текста: ${p.font}%`, `<input type="range" id="font" min="85" max="130" step="5" value="${p.font}" data-chg="pref" data-key="font">`)}<div class="radios">${radio('density', 'normal', 'Нормално')}${radio('density', 'compact', 'Сбито')}</div><label class="check"><input type="checkbox" id="motion" data-chg="pref-bool" data-key="motion"${p.motion === 'reduce' ? ' checked' : ''}><span>Без анимации</span></label><label class="check"><input type="checkbox" id="ticker-on" data-chg="pref-bool" data-key="ticker"${p.ticker ? ' checked' : ''}><span>Лента с обяви горе</span></label>`)}
    ${card('Правила на училището', `<p class="fld__label">Едно закъснение се брои като</p><div class="radios">${radio('lateRule', 2, '½ неизвинено')}${radio('lateRule', 3, '⅓ неизвинено')}</div>${fld('Предупреждение от (неизвинени)', `<input class="field" type="number" id="warnAt" min="1" max="50" value="${p.warnAt}" data-chg="pref" data-key="warnAt">`)}<div class="form form--row">${fld('Първи час', `<input class="field" type="time" id="dayStart" value="${p.dayStart}" data-chg="pref" data-key="dayStart">`)}${fld('Продължителност', `<select class="field" id="lessonMin" data-chg="pref" data-key="lessonMin">${opts([[35, '35 мин'], [40, '40 мин'], [45, '45 мин']], p.lessonMin)}</select>`)}</div>`)}
    ${card('Данни', `<p class="muted">Всичко е примерно и се пази в localStorage на този браузър.</p><div class="row"><button type="button" class="btn" data-act="export">Копирай всичко като JSON</button><button type="button" class="btn btn--danger" data-act="reset">Нулирай примерните данни</button></div><form class="form" data-sub="import">${fld('Внеси JSON', '<textarea class="field mono" name="json" id="import-json" rows="4" placeholder="Поставете копирания JSON тук"></textarea>')}<button class="btn" type="submit">Внеси</button></form>`, { cls: 'span2' })}
  </div>`;
}
CHG.pref = (el) => {
  const num = ['font', 'warnAt', 'lateRule', 'lessonMin'].includes(el.dataset.key);
  S.prefs[el.dataset.key] = num ? Number(el.value) : el.value;
  save();
  document.dispatchEvent(new Event('prefs'));
  rerender();
};
CHG['pref-bool'] = (el) => {
  S.prefs[el.dataset.key] = el.dataset.key === 'motion' ? (el.checked ? 'reduce' : 'auto') : el.checked;
  save();
  document.dispatchEvent(new Event('prefs'));
  rerender();
};
ACT.export = () => copyText(JSON.stringify(S), 'Данните са копирани като JSON');
ACT.reset = () => confirmBox('Всички ваши промени ще изчезнат и примерните данни ще се върнат.', 'Нулирай', () => {
  resetData();
  Object.keys(UI).forEach((k) => delete UI[k]);
  document.dispatchEvent(new Event('prefs'));
  document.dispatchEvent(new Event('ticker'));
  document.dispatchEvent(new Event('notifs'));
  go('tablo');
  toast('Данните са нулирани');
});
SUB.import = (form, data) => {
  try {
    const next = JSON.parse(String(data.get('json')));
    if (!next || !Array.isArray(next.grades) || !next.prefs) throw new Error('shape');
    setState(next);
    document.dispatchEvent(new Event('prefs'));
    document.dispatchEvent(new Event('ticker'));
    document.dispatchEvent(new Event('notifs'));
    go('tablo');
    toast('Данните са внесени');
  } catch {
    toast('Това не е JSON от Бележник. Копирайте го с бутона „Копирай всичко като JSON“.');
  }
};

/* ---------- Функции ---------- */
export const FEATURES = [
  ['Навсякъде', 'tablo', ['Четири роли: ученик, родител, учител, директор', 'Смяна на ролята от горната лента', 'Светла, тъмна и автоматична тема', 'Командна палитра с Ctrl+K или /', 'Търсене в оценки, домашни, съобщения, обяви и ученици', 'Клавишни комбинации G + буква за всеки раздел', 'Комбинациите работят и на кирилска клавиатура', 'Помощ за клавишите с ?', 'Известия с брояч на камбанката', 'Отваряне на раздела от известието', 'Всички известия като прочетени с един бутон', 'Лента с обявите, която тече', 'Часовник с текущия час или междучасие', 'Пазене на всичко в браузъра', 'Отмяна след изтриване', 'Потвърждения вътре в страницата', 'Меню за телефон, което се плъзга', 'Отделен адрес за всеки раздел', 'Пропуск към съдържанието за клавиатура', 'Видим фокус за клавиатура']],
  ['Табло', 'tablo', ['Поздрав според часа на деня', 'Общ успех с думата за оценката', 'Неизвинени отсъствия, които светват при прага', 'Какво е сега: час, междучасие и минути до звънеца', 'Брой домашни и просрочени', 'Днешната програма с отбелязан текущ час', 'Последните оценки', 'Предстоящи домашни и контролни', 'Последните обяви', 'Напомняне на родителя за неподписани отзиви', 'Табло за учителя: среден по предмет и чакащи бележки', 'Табло за директора: паралелки, ученици, успех']],
  ['Оценки', 'ocenki', ['Оценки по предмети за I и II срок', 'Цветове по шестобалната система', 'Среден успех с десетична запетая', 'Предложение за срочна оценка (5,50 става 6)', 'Общ успех', 'Отбелязване на оценките от последните 7 дни', 'Подробности за всяка оценка', 'Филтър по вид изпитване', 'Търсене на предмет', 'Подреждане по 5 начина', 'Разпределение на оценките', 'Какво ми трябва: колко шестици до целта', 'Въображаеми оценки и как променят средния', 'Копиране на оценките като CSV']],
  ['Отсъствия', 'otsastviya', ['Извинени, неизвинени и закъснения', 'Закъсненията се превръщат в ½ или ⅓ неизвинено', 'Предупреждение при праг от неизвинени', 'Филтър по вид и по предмет', 'Отсъствия по месеци', 'Предметите с най-много отсъствия', 'Родителят подава бележка за извиняване', 'Една бележка за целия ден', 'Статус на бележката: чака, отказана', 'Учителят одобрява или отказва бележки', 'Таблица на класа с отбелязан праг', 'Копиране като CSV']],
  ['Програма', 'programa', ['Седмична програма в таблица', 'Ден по ден на телефон', 'Отбелязан днешен ден и текущ час', 'Звънец с часовете на всеки час', 'Подробности за час: учител, кабинет, домашно, контролно', 'Брой часове по предмет седмично', 'Настройка на първия час и продължителността']],
  ['Домашни и контролни', 'domashni', ['Домашни със срок и оставащи дни', 'Отбелязване като готово', 'Филтър: предстоящи, просрочени, готови, всички', 'Филтър по предмет', 'Напредък за седмицата', 'Лични задачи', 'Учителят задава домашно', 'Обратно броене до следващото контролно', 'Предупреждение при няколко изпитвания в един ден', 'Моята оценка до минало контролно', 'Учителят насрочва контролно']],
  ['Календар', 'kalendar', ['Месечен календар от понеделник', 'Месец напред, назад и днес', 'Контролни, домашни, празници и мои събития', 'Филтри по вид събитие', 'Подробности за избран ден', 'Добавяне и изтриване на мои събития']],
  ['Общуване', 'saobshteniya', ['Входящи, изпратени и със звезда', 'Ново съобщение до учител или директор', 'Учителят пише на всички родители на класа', 'Отговор с цитат', 'Непрочетените са удебелени', 'Връщане като непрочетено', 'Търсене в съобщенията', 'Изтриване с отмяна', 'Автоматичен отговор в демото', 'Обяви с етикети и закачени отгоре', 'Публикуване и изтриване на обяви', 'Похвали, забележки и информация', 'Родителят подписва отзив', 'Учителят пише отзив']],
  ['Клас и статистика', 'klas', ['Списък на класа с номерата от дневника', 'Търсене на съученик', 'Рождени дни през месеца', 'Учители, предмети и кабинети', 'Съобщение до учител от списъка', 'Среден успех по месеци: аз и класът', 'Всеки предмет: аз и класът', 'Най-силен предмет и предмет за наваксване', 'Успех по вид изпитване']],
  ['За учителя и директора', 'dnevnik', ['Електронен дневник: ученици и оценки', 'Бързо писане на оценка с вид и бележка', 'Изтриване на оценка', 'Среден и срочна за всеки ученик', 'Разпределение на оценките в класа', 'Теми на уроците', 'Проверка на присъствие с три състояния', 'Записване на отсъствията без дубликати', 'Всички паралелки с успех и отсъствия', 'Подреждане на паралелките', 'Успех по випуски', 'Копиране на таблиците като CSV']],
  ['Стол и настройки', 'stol', ['Седмично меню', 'Алергени и филтър по алерген', 'Записване за обяд по дни', 'Сума за седмицата в евро', 'Размер на текста', 'Сбито разположение', 'Цвят на акцента', 'Без анимации', 'Изключване на лентата с обяви', 'Копиране на всички данни като JSON', 'Внасяне на JSON', 'Нулиране на примерните данни']],
];
function funkcii() {
  const q = norm(ui('fq', ''));
  const total = FEATURES.reduce((s, [, , l]) => s + l.length, 0);
  const groups = FEATURES.map(([name, route, list]) => [name, route, list.filter((f) => !q || norm(f).includes(q))]).filter(([, , l]) => l.length);
  let n = 0;
  return `${head(`${total} функции`, 'Всичко, което Бележник прави. Всяка точка работи.')}
  <div class="toolbar">${fld('Търси функция', `<input class="field" type="search" id="fq" data-inp="ui" data-key="fq" value="${esc(UI.fq ?? '')}" placeholder="напр. CSV">`, 'fld--grow')}</div>
  <div class="feats">${groups.map(([name, route, list]) => `<section class="feat"><h2 class="feat__title">${esc(name)} <a class="lnk" href="#${route}">отвори →</a></h2><ol class="feat__list">${list.map((f) => { n += 1; return `<li><span class="mono feat__n">${String(n).padStart(3, '0')}</span>${esc(f)}</li>`; }).join('')}</ol></section>`).join('') || empty('Няма такава функция.')}</div>`;
}

export const VIEWS = { tablo, ocenki, otsastviya, programa, domashni, kontrolni, kalendar, saobshteniya, obyavi, otzivi, klas, statistika, dnevnik, prisastvie, uchilishte, stol, nastroyki, funkcii };
