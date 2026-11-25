/**
 * Tournament facts shown on the page: links, the deadline, scoring, the
 * timeline and the rules people ask about. Source: the official 2026/27
 * rules from the Ministry of Education and the host school's tournament page.
 */

/** Registration closes on 29 November 2026 at 23:59 Bulgarian time (UTC+2 in winter). */
export const REGISTRATION_DEADLINE = '2026-11-29T23:59:00+02:00';

/** Scoring for software applications: 100 points in four parts. */
export const SCORING = [
  { id: 'general', name: 'General', points: 20, items: ['Originality and clear goals', 'Completeness', 'Use in real life', 'New technologies'] },
  { id: 'design', name: 'Design', points: 25, items: ['Choice of technologies', 'Architecture: layers, interface separate from logic, security', 'Interface and user experience'] },
  {
    id: 'implementation',
    name: 'Implementation',
    points: 35,
    items: [
      'Code quality, comments and standards',
      'Data protection and protection from common attacks',
      'Speed, error handling and easy installation',
      'A polished interface in correct Bulgarian',
      'Responsive layout with light and dark modes',
    ],
  },
  { id: 'defense', name: 'Defense', points: 20, items: ['Testing evidence', 'User documentation and a system description', 'Advertising materials', 'The presentation and your answers'] },
];

/** First and last day shown on the timeline. */
export const TIMELINE_RANGE = { first: '2026-11-25', last: '2026-12-06' };

/** Dates up to the results. Kind "official" comes from the rules; "plan" is my suggestion. */
export const TIMELINE = [
  { start: '2026-11-25', label: 'Shortlist two ideas and ask a teacher to supervise', kind: 'plan' },
  { start: '2026-11-26', label: 'Run the spike test, then choose', kind: 'plan' },
  { start: '2026-11-27', label: 'Put a basic version online with test accounts', kind: 'plan' },
  { start: '2026-11-28', label: 'Register early', kind: 'plan' },
  { start: '2026-11-29', label: 'Registration closes at 23:59', kind: 'official' },
  { start: '2026-11-30', end: '2026-12-02', label: 'Core feature, security, tests and a small validation study', kind: 'plan' },
  { start: '2026-12-01', label: 'Defense schedule published', kind: 'official' },
  { start: '2026-12-03', label: 'Feature freeze: docs, leaflet, slides, rehearsal', kind: 'plan' },
  { start: '2026-12-04', label: 'Travel to Sofia', kind: 'plan' },
  { start: '2026-12-05', label: 'Defense day: opening at 9:00, defenses 9:30–18:30', kind: 'official' },
  { start: '2026-12-06', label: 'Results and awards at 10:00', kind: 'official' },
];

/** The rules that decide what you can build, as questions. */
export const FAQ = [
  {
    q: 'Who can enter, and in which category?',
    a: [
      'Grades 8–10 compete in Софтуерни приложения (software applications). Younger pupils may enter an older category and are then ranked with the older pupils.',
      'At most two authors per project and one project per pupil. A supervisor, a teacher or a consultant, is required.',
    ],
  },
  {
    q: 'How do we register?',
    a: [
      'Through the form on the tournament page, by 29 November at 23:59. Late entries aren’t accepted.',
      'Fill it in Bulgarian and spell every name exactly as it should appear on the certificates.',
    ],
  },
  {
    q: 'When does the website have to be online?',
    a: [
      'From registration until the end of the tournament, with a test account for every role.',
      'A program that people install instead needs an installer and an uninstaller.',
    ],
  },
  {
    q: 'What do we hand in?',
    a: [
      'Before the tournament: a shared cloud folder with the source code (required), executables, documentation and presentation. You send the link in advance.',
      'On site: one folder with a labelled USB stick or CD/DVD holding the final version, documentation of at most five A4 pages (Times New Roman 12, 1.5 spacing), one advertising leaflet and the Appendix 4 declaration.',
      'The documentation follows Appendix 1: Тема, Автори, Ръководител and a Резюме with Цели, Етапи, Сложност, Архитектура, Реализация, Описание and Заключение.',
    ],
  },
  {
    q: 'How does the defense work?',
    a: ['15 minutes including questions, and every author must speak.', 'Bring ID, and a USB stick or your own laptop.'],
  },
  {
    q: 'What isn’t allowed?',
    a: [
      'Projects that placed 1st–3rd at an earlier national competition of the Ministry of Education. The same technical solution with new content counts as the same project.',
      'Projects that break the law, political propaganda and company advertising. Student companies are allowed.',
    ],
  },
  {
    q: 'Which forms do we need?',
    a: [
      'The Appendix 4 declaration: the software you used, that the code is your own work, and GPL use in Bulgarian education.',
      'A consent declaration to the school director beforehand: Appendix 2 from a parent, or Appendix 3 if you are 16 or older.',
    ],
  },
  {
    q: 'Can a game enter?',
    a: [
      'There is no games category for grades 8–12. A game can enter Софтуерни приложения as a multimedia application if it solves a concrete problem, as a serious game.',
    ],
  },
];
