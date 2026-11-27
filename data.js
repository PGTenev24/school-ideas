/**
 * Примерни данни за дневника: училище, клас 10 Б, учители, програма,
 * оценки, отсъствия, домашни, контролни, съобщения и меню.
 * Всички хора и училището са измислени. Генерирането е детерминирано,
 * така че всяко нулиране връща същите данни.
 */
export const VERSION = 1;

export const SCHOOL = { name: 'Примерна гимназия „Звездица“', town: 'Бургас', year: '2026/2027', cls: '10 Б', classId: '10Б' };

const TEACHERS = [
  ['t1', 'Мария Георгиева'], ['t2', 'Даниела Стоянова'], ['t3', 'Кристина Вълчева'], ['t4', 'Петър Колев'],
  ['t5', 'Ивайло Димов'], ['t6', 'Росица Николова'], ['t7', 'Стефан Атанасов'], ['t8', 'Анелия Маринова'],
  ['t9', 'Цветелина Йорданова'], ['t10', 'Николай Пенев'], ['t11', 'Георги Тончев'],
];

/** id, име, съкращение, учител, кабинет, оценява ли се */
const SUBJECTS = [
  ['bel', 'Български език и литература', 'БЕЛ', 't1', '204', true],
  ['en', 'Английски език', 'АЕ', 't2', '301', true],
  ['de', 'Немски език', 'НЕ', 't3', '302', true],
  ['mat', 'Математика', 'МАТ', 't4', '205', true],
  ['inf', 'Информатика', 'ИНФ', 't5', 'К1', true],
  ['it', 'Информационни технологии', 'ИТ', 't5', 'К2', true],
  ['ist', 'История и цивилизации', 'ИЦ', 't6', '108', true],
  ['geo', 'География и икономика', 'ГИ', 't7', '110', true],
  ['fil', 'Философия', 'ФИЛ', 't8', '106', true],
  ['bio', 'Биология и здравно образование', 'БЗО', 't9', 'Лаб. 2', true],
  ['fiz', 'Физика и астрономия', 'ФА', 't10', 'Лаб. 1', true],
  ['him', 'Химия и опазване на околната среда', 'ХООС', 't9', 'Лаб. 2', true],
  ['fvs', 'Физическо възпитание и спорт', 'ФВС', 't11', 'Физк. салон', true],
  ['chk', 'Час на класа', 'ЧК', 't5', 'К1', false],
];

/** Седмична програма на 10 Б: понеделник до петък. */
const TIMETABLE = [
  ['bel', 'mat', 'en', 'inf', 'ist', 'fvs', 'geo'],
  ['mat', 'bel', 'fiz', 'him', 'en', 'de', 'fil'],
  ['en', 'bio', 'mat', 'it', 'bel', 'ist', 'fvs'],
  ['de', 'mat', 'geo', 'bel', 'fiz', 'en', 'chk'],
  ['bio', 'him', 'inf', 'it', 'fil', 'de'],
];

const FIRST_M = ['Александър', 'Георги', 'Мартин', 'Николай', 'Калоян', 'Димитър', 'Виктор', 'Иван', 'Борис', 'Стефан', 'Теодор', 'Кристиян', 'Даниел'];
const FIRST_F = ['Мария', 'Елена', 'Габриела', 'Никол', 'Ивана', 'Божидара', 'Симона', 'Йоана', 'Пламена', 'Десислава', 'Радост', 'Михаела', 'Виктория'];
const LAST = ['Петров', 'Иванов', 'Георгиев', 'Димитров', 'Николов', 'Стоянов', 'Колев', 'Тодоров', 'Христов', 'Маринов', 'Ангелов', 'Василев', 'Илиев'];

const TESTS = [
  ['mat', '2026-10-08', 'Контролно', 'Квадратни неравенства'],
  ['bel', '2026-10-21', 'Класна работа', 'Аргументативен текст'],
  ['en', '2026-11-12', 'Тест', 'Unit 3: Technology'],
  ['fiz', '2026-11-19', 'Контролно', 'Електростатика'],
  ['mat', '2026-12-01', 'Контролно', 'Тригонометрични функции'],
  ['him', '2026-12-03', 'Тест', 'Въглеводороди'],
  ['inf', '2026-12-03', 'Контролно', 'Рекурсия и сортиране'],
  ['bel', '2026-12-09', 'Класна работа', 'Интерпретативно съчинение'],
  ['ist', '2026-12-15', 'Тест', 'Европа през XIX век'],
  ['de', '2026-12-17', 'Тест', 'Lektion 4–5'],
];

const HOMEWORK = [
  ['bel', 'Анализ на откъс от „Под игото“, до 2 страници', '2026-11-18', '2026-11-25'],
  ['mat', 'Задачи 3–12 от стр. 58: тригонометрични функции', '2026-11-23', '2026-11-26'],
  ['en', 'Essay: social media and teenagers, 180 words', '2026-11-20', '2026-11-27'],
  ['fiz', 'Задачи за закона на Кулон, упражнение 7', '2026-11-24', '2026-11-30'],
  ['inf', 'Сортиране чрез сливане на C++, качи решението', '2026-11-23', '2026-12-01'],
  ['him', 'Таблица на алканите до C10: формули и имена', '2026-11-25', '2026-12-02'],
  ['geo', 'Карта на природните ресурси на Европа', '2026-11-26', '2026-12-03'],
  ['de', 'Wortschatz: Lektion 5, Übung 3', '2026-11-26', '2026-12-03'],
  ['bio', 'Схема на нервната система с означения', '2026-11-27', '2026-12-04'],
  ['it', 'Електронна таблица с бюджет за класна екскурзия', '2026-11-20', '2026-12-07'],
  ['fil', 'Есе „Свобода и отговорност“, 1 страница', '2026-11-26', '2026-12-09'],
  ['ist', 'Презентация за Априлското въстание', '2026-11-16', '2026-11-23'],
  ['mat', 'Подготовка за контролното: задачите от стр. 64', '2026-11-27', '2026-11-30'],
];

const MENU = [
  { soup: 'Пилешка супа', main: 'Кюфтета с картофено пюре', dessert: 'Ябълка', allergens: ['глутен', 'мляко', 'яйца'] },
  { soup: 'Боб чорба', main: 'Спагети болонезе', dessert: 'Кисело мляко с мед', allergens: ['глутен', 'мляко'] },
  { soup: 'Крем супа от тиква', main: 'Пилешко с ориз и зеленчуци', dessert: 'Тиквеник', allergens: ['глутен', 'мляко', 'яйца'] },
  { soup: 'Леща', main: 'Мусака', dessert: 'Портокал', allergens: ['мляко', 'яйца'] },
  { soup: 'Таратор', main: 'Риба с картофи на фурна', dessert: 'Мляко с ориз', allergens: ['риба', 'мляко', 'ядки'] },
];

export const HOLIDAYS = [
  { from: '2026-09-15', to: '2026-09-15', title: 'Начало на учебната година' },
  { from: '2026-11-01', to: '2026-11-01', title: 'Ден на народните будители' },
  { from: '2026-12-23', to: '2027-01-03', title: 'Коледна ваканция (примерни дати)' },
  { from: '2027-03-03', to: '2027-03-03', title: 'Освобождението на България' },
  { from: '2027-05-24', to: '2027-05-24', title: 'Ден на светите братя Кирил и Методий' },
];

/** Детерминиран генератор на случайни числа (mulberry32). */
function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n) => String(n).padStart(2, '0');
const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const weekday = (iso) => new Date(`${iso}T12:00:00`).getDay() - 1;

/** Делничните дни от from до to включително. */
function schoolDays(from, to) {
  const out = [];
  const day = new Date(`${from}T12:00:00`);
  const end = new Date(`${to}T12:00:00`);
  while (day <= end) {
    const w = day.getDay();
    if (w > 0 && w < 6) out.push(isoOf(day));
    day.setDate(day.getDate() + 1);
  }
  return out;
}

/** Цялото начално състояние на дневника. */
export function seed() {
  const r = rng(2026);
  const pick = (list) => list[Math.floor(r() * list.length)];
  const teachers = TEACHERS.map(([id, name]) => ({ id, name }));
  const subjects = SUBJECTS.map(([id, name, short, teacher, room, graded]) => ({ id, name, short, teacher, room, graded }));
  const graded = subjects.filter((s) => s.graded);

  // Класът: номерата са по азбучен ред на името, както в дневника.
  const raw = [];
  FIRST_M.forEach((first, i) => raw.push({ first, last: LAST[i], g: 'm' }));
  FIRST_F.forEach((first, i) => raw.push({ first, last: `${LAST[(i + 5) % 13]}а`, g: 'f' }));
  raw.sort((a, b) => `${a.first} ${a.last}`.localeCompare(`${b.first} ${b.last}`, 'bg'));
  const students = raw.map((s, i) => ({
    id: `s${i + 1}`,
    num: i + 1,
    first: s.first,
    name: `${s.first} ${s.last}`,
    g: s.g,
    bday: `${pad(1 + Math.floor(r() * 12))}-${pad(1 + Math.floor(r() * 28))}`,
  }));
  const meId = students.find((s) => s.name === 'Виктория Николова').id;
  students.find((s) => s.id === meId).bday = '11-30';

  const days = schoolDays('2026-09-15', '2026-11-27');
  const daysFor = {};
  graded.forEach((s) => {
    daysFor[s.id] = days.filter((d) => TIMETABLE[weekday(d)].includes(s.id));
  });
  const tests = TESTS.map(([sub, date, kind, topic], i) => ({ id: `k${i + 1}`, sub, date, kind, topic }));

  // Оценки: всеки ученик има ниво, всеки предмет го измества малко.
  const grades = [];
  let gid = 0;
  students.forEach((st) => {
    const base = st.id === meId ? 5.3 : 3.3 + r() * 2.5;
    graded.forEach((sub) => {
      const offset = (r() - 0.5) * 1.2;
      const make = (date, type) => {
        const v = Math.max(2, Math.min(6, Math.round(base + offset + (r() - 0.5) * 1.8)));
        grades.push({ id: `g${++gid}`, s: st.id, sub: sub.id, v, type, date, t: sub.teacher, note: '' });
      };
      tests.filter((t) => t.sub === sub.id && t.date <= '2026-11-27').forEach((t) => make(t.date, t.kind));
      const count = 2 + Math.floor(r() * 4);
      for (let k = 0; k < count; k += 1) make(pick(daysFor[sub.id]), pick(['Устно', 'Устно', 'Работа в час', 'Домашна работа', 'Проект']));
    });
  });
  grades.sort((a, b) => a.date.localeCompare(b.date));
  grades.filter((g) => g.s === meId && g.type === 'Проект').forEach((g) => { g.note = 'Добре защитен проект, с ясна структура.'; });

  // Отсъствия: часът и предметът идват от програмата за този ден.
  const absences = [];
  let aid = 0;
  students.forEach((st) => {
    const count = st.id === meId ? 9 : Math.floor(r() * 16);
    for (let k = 0; k < count; k += 1) {
      const date = pick(days);
      const day = TIMETABLE[weekday(date)];
      const per = Math.floor(r() * day.length);
      const x = r();
      absences.push({ id: `a${++aid}`, s: st.id, date, per: per + 1, sub: day[per], kind: x < 0.55 ? 'e' : x < 0.8 ? 'u' : 'l', req: null });
    }
  });
  const mine = absences.filter((a) => a.s === meId);
  ['e', 'e', 'e', 'e', 'u', 'u', 'l', 'l', 'l'].forEach((kind, i) => { mine[i].kind = kind; });
  mine.find((a) => a.kind === 'u').req = { reason: 'Медицинска бележка', note: 'Бях на лекар, бележката е при класния.', status: 'pending', date: '2026-11-26' };
  absences.filter((a) => a.s !== meId && a.kind === 'u').slice(0, 2).forEach((a) => {
    a.req = { reason: 'Заявление от родител', note: 'Семейни причини.', status: 'pending', date: '2026-11-25' };
  });

  const homework = HOMEWORK.map(([sub, title, given, due], i) => ({ id: `h${i + 1}`, sub, title, given, due, personal: false }));

  const messages = [
    { from: 't5', to: 'me', subj: 'Регистрация за турнира „Джон Атанасов“', body: 'Здравейте! Регистрацията за националния турнир по ИТ е до 29 ноември, 23:59. Който иска да участва, да ми пише до четвъртък, за да съм ръководител на проекта.', date: '2026-11-25', read: false, star: true },
    { from: 't4', to: 'me', subj: 'Контролно по математика на 1 декември', body: 'Контролното е върху тригонометричните функции. Преговорете задачите от стр. 58 до 64. Ще има 6 задачи за 40 минути.', date: '2026-11-24', read: false, star: false },
    { from: 't1', to: 'me', subj: 'Критерии за класната работа', body: 'Прикачвам критериите за интерпретативното съчинение: теза, аргументация, композиция, езикова грамотност. Всеки критерий носи по 5 точки.', date: '2026-11-20', read: true, star: false },
    { from: 'dir', to: 'me', subj: 'Коледен базар', body: 'Скъпи родители и ученици, коледният базар ще бъде на 18 декември във фоайето. Приходите отиват за нов физкултурен салон.', date: '2026-11-18', read: true, star: false },
    { from: 't11', to: 'me', subj: 'Спортен празник', body: 'Спортният празник на гимназията е на 4 декември. Носете екип и вода. Записване за щафетата при мен.', date: '2026-11-10', read: true, star: false },
    { from: 't2', to: 'me', subj: 'Essay feedback', body: 'Good structure and clear arguments. Work on linking words and check your articles. Mark: 5.', date: '2026-11-06', read: true, star: false },
    { from: 'me', to: 't4', subj: 'Отсъствие на 26 ноември', body: 'Здравейте, г-н Колев! Виктория отсъства по здравословни причини. Ще донесем медицинска бележка.', date: '2026-11-26', read: true, star: false },
  ].map((m, i) => ({ id: `m${i + 1}`, folder: m.from === 'me' ? 'out' : 'in', ...m }));

  const announcements = [
    { title: 'Родителска среща на 10 Б', body: 'На 3 декември от 18:00 в кабинет К1. Ще обсъдим успеха за първия срок и екскурзията през пролетта.', date: '2026-11-24', by: 't5', tag: 'Клас', pin: true },
    { title: 'Турнир по ИТ „Джон Атанасов“', body: 'Регистрацията е до 29 ноември, 23:59. Проектите се защитават в София на 5 декември. Ръководител: г-н Димов.', date: '2026-11-23', by: 't5', tag: 'Състезания', pin: true },
    { title: 'Коледен базар: търсим доброволци', body: 'Нужни са ни по двама ученици от клас за щандовете. Записване в учителската до 10 декември.', date: '2026-11-18', by: 'dir', tag: 'Училище', pin: false },
    { title: 'Промяна в стола', body: 'От 1 декември обядът за 10-ти клас е в 12:40, след 5-ия час.', date: '2026-11-16', by: 'dir', tag: 'Стол', pin: false },
    { title: 'Общински кръг на олимпиадата по математика', body: 'Записването е при г-н Колев. Датата ще бъде обявена от РУО (примерна обява).', date: '2026-11-12', by: 't4', tag: 'Състезания', pin: false },
    { title: 'Спортен празник', body: 'На 4 декември. Щафета, волейбол и футбол между класовете.', date: '2026-11-10', by: 't11', tag: 'Спорт', pin: false },
  ].map((a, i) => ({ id: `n${i + 1}`, ...a }));

  const remarks = [
    { s: meId, date: '2026-11-13', sub: 'inf', kind: 'praise', text: 'Отлично решение на задачата с рекурсия, обяснено пред класа.', by: 't5', signed: true },
    { s: meId, date: '2026-11-24', sub: 'chk', kind: 'info', text: 'Родителска среща на 3 декември от 18:00 в кабинет К1.', by: 't5', signed: false },
    { s: meId, date: '2026-11-05', sub: 'fvs', kind: 'remark', text: 'Без спортен екип в час.', by: 't11', signed: false },
    { s: meId, date: '2026-10-22', sub: 'bel', kind: 'praise', text: 'Второ място в училищния литературен конкурс.', by: 't1', signed: true },
    { s: students[2].id, date: '2026-11-19', sub: 'inf', kind: 'remark', text: 'Използване на телефон по време на контролно.', by: 't5', signed: false },
    { s: students[7].id, date: '2026-11-17', sub: 'it', kind: 'praise', text: 'Помогна на съученици с електронните таблици.', by: 't5', signed: true },
  ].map((x, i) => ({ id: `z${i + 1}`, ...x }));

  const classes = [];
  [8, 9, 10, 11, 12].forEach((grade) => ['А', 'Б', 'В'].forEach((letter) => {
    classes.push({ id: `${grade}${letter}`, name: `${grade} ${letter}`, students: 22 + Math.floor(r() * 7), avg: 4.2 + r() * 1.3, absU: Math.round(r() * 120), absE: Math.round(200 + r() * 400), head: pick(teachers).id });
  }));

  const topics = [
    ['2026-11-27', 'inf', 'Сортиране чрез сливане: упражнение'],
    ['2026-11-20', 'inf', 'Сортиране чрез сливане'],
    ['2026-11-13', 'inf', 'Рекурсия: задачи'],
    ['2026-11-26', 'it', 'Формули и функции в електронни таблици'],
    ['2026-11-19', 'it', 'Диаграми в електронни таблици'],
  ].map(([date, sub, text], i) => ({ id: `p${i + 1}`, date, sub, text }));

  const notifs = [
    { text: 'Ново съобщение от Ивайло Димов: Регистрация за турнира', route: 'saobshteniya' },
    { text: 'Ново съобщение от Петър Колев: Контролно по математика', route: 'saobshteniya' },
    { text: 'Нов отзив: Родителска среща на 3 декември', route: 'otzivi' },
    { text: 'Нова обява: Родителска среща на 10 Б', route: 'obyavi' },
  ].map((n, i) => ({ id: `x${i + 1}`, date: '2026-11-25', read: false, ...n }));

  return {
    v: VERSION,
    role: 'student',
    me: meId,
    teacherMe: 't5',
    director: 'Елена Христова',
    classTeacher: 't5',
    prefs: { theme: 'system', accent: 'blue', font: 100, density: 'normal', motion: 'auto', lateRule: 2, warnAt: 5, dayStart: '07:30', lessonMin: 40, ticker: true },
    teachers, subjects, students, timetable: TIMETABLE, grades, absences, homework, hwDone: { h1: true, h3: true, h12: true },
    tests, messages, announcements, remarks, classes, topics, notifs, events: [], menu: MENU, lunch: {},
  };
}
