/**
 * Online and privacy ideas, part one: tracking on school websites and
 * whether AI assistants answer school questions correctly.
 * Ratings are estimates from the brainstorm, not measurements.
 */

/** @type {import('./index.js').Idea[]} */
export const onlineIdeas = [
  {
    id: 'sledyat-li-ni',
    name: 'Следят ли ни?',
    theme: 'online',
    rank: 2,
    pitch: 'Shows which companies get visitors’ data from school websites, and how to fix it.',
    school: { level: 'direct', note: 'Audits school websites, whose visitors are often children.' },
    ceiling: 4,
    risk: 2,
    crowded: { level: 'no', note: '' },
    tech: ['Playwright', 'Network analysis', 'Privacy'],
    problem:
      'School sites embed outside services: analytics, YouTube, Facebook widgets, Google Fonts. Each can send a visitor’s data to another company before anyone clicks “accept”, which EU cookie rules forbid for non-essential cookies. The project measures how common this is and tells each school what to fix.',
    how: [
      'A headless browser opens each site three times: without clicking anything, after “reject” and after “accept”.',
      'It records cookies and every request to another company’s domain, and matches them against an open tracker list.',
      'Findings include trackers before consent, an ignored “reject”, no reject button on the first screen, YouTube without privacy mode, fonts loaded from Google’s servers and session-recording scripts.',
      'Each finding gets an evidence label (strong, medium or weak) and a fix ticket with the exact code to change.',
    ],
    must: ['The three-way scan', 'A report per site with evidence and fix tickets', 'One region’s schools (e.g. Burgas) in a table and on a map'],
    should: ['Weekly rescans with a progress chart', 'A PDF for the director', 'A director role that proves it runs the site and gets alerts', 'Щит’s HTTPS and email checks as a second tab'],
    could: ['Kindergartens and municipal sites', 'A letter template for the school'],
    jury: 'A jury member types any school’s address and sees, within a minute, which companies got data before anything was clicked.',
    hard: 'Finding and clicking the consent buttons on many different banners, in Bulgarian and English.',
    proof: 'Check 30 sites by hand in the browser’s developer tools and publish how often the tool agrees.',
    risks: ['Call findings observations against EDPB guidance, not legal verdicts.', 'Respect robots.txt and keep the request rate low.', 'Record where the school list came from.'],
    spike: 'Scan ten school sites in all three modes and compare the results with the developer tools by hand.',
    basis: ['Blacklight by The Markup', 'EDPB cookie-banner report (2023)', 'Xaeo’s evidence labels, fix tickets and weekly rescans', 'Munich court ruling on Google Fonts (2022)'],
    route: 'School directors and IT teachers first, then the regional education office (РУО) for a region-wide report.',
  },
  {
    id: 'kakvo-kazva-ii',
    name: 'Какво казва ИИ?',
    theme: 'online',
    rank: 6,
    pitch: 'Checks whether AI assistants answer correctly about schools and admission, and how to fix it.',
    school: { level: 'direct', note: 'Admission, deadlines and documents for pupils and parents.' },
    ceiling: 4,
    risk: 3,
    crowded: { level: 'check', note: 'I couldn’t find what Веритус (2026) did; check with your teacher.' },
    tech: ['LLM APIs', 'Fact checking', 'Structured data'],
    problem:
      'Parents and pupils ask AI assistants about admission, deadlines, documents and fees. An outdated or invented answer means a missed deadline. One test: after the switch to the euro on 1 January 2026, do assistants still quote fees in leva? You would measure that; it isn’t a known fact.',
    how: [
      'A hand-picked question set, e.g. 40 questions about admission after 7th grade in Burgas, each with the official answer, a source link and a date.',
      'The app asks two or three AI models through their APIs every week, three times each, because answers vary.',
      'It pulls out checkable facts (dates, numbers, names) and marks each answer correct, outdated, wrong or missing.',
      'A report per school or regional office lists fixes: a clear, dated facts page plus schema.org FAQ markup.',
    ],
    must: ['Question set with sources', 'The runner', 'The comparison', 'A dashboard with evidence'],
    should: ['A weekly trend', 'A PDF report', 'A review queue for unclear answers'],
    could: ['Municipal services', 'Other regions'],
    jury: 'The jury asks their own question; two assistants answer live and a wrong date turns red next to the official source.',
    hard: 'Grading free text fairly. Auto-grade only checkable facts and let people label the rest.',
    proof: 'Two people label a sample separately; report how often they agree.',
    risks: [
      'Needs paid API keys, though the amounts are small.',
      'Answers change between runs.',
      'AI was last year’s most crowded topic. This audits AI rather than being a chatbot, so say so early.',
      'Credit Xaeo as inspiration; don’t copy its name, look or wording.',
    ],
    spike: 'Write ten questions with official answers and run them through two models three times.',
    basis: ['Xaeo’s AI-visibility reports', 'Fact-checking practice'],
    route: 'The regional education office (РУО) and school websites, and parents during admission season.',
  },
];
