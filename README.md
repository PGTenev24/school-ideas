# School ideas

A board of 19 school-related project ideas for the national IT tournament „Джон Атанасов“ 2026, for choosing one before registration closes.

## What it does

- Ranks every idea and shows its full plan: the problem, how it works, must/should/could features, the jury moment, risks and a one-day spike test.
- Filters by theme, build risk, school link and crowded topics, with full-text search.
- Places the ideas on a risk matrix (jury ceiling against build risk).
- Shows the scoring, a timeline with a live countdown to registration, and the rules as questions.
- Lets you star ideas and compare them side by side (saved in your browser only).
- Has light (exercise book) and dark (blackboard) themes and works on phones.

Ratings are estimates from a brainstorm, not measurements.

## Technologies

- Plain HTML, CSS and JavaScript (ES modules), no build step.
- Fonts: Sofia Sans and Caveat from Google Fonts.
- Tests: Node.js 24 built-in test runner.

## Run it (Windows PowerShell)

```powershell
cd "D:\Programirane\codingburgas\John Atanasov\school-ideas"
```

```powershell
py -3.13 -m http.server 8765
```

Then open http://localhost:8765/preview.html. `index.html` is the same page without the `<html>`/`<head>` wrapper, as published to Claude Artifacts.

Run the tests:

```powershell
npm test
```

## Project structure

```
school-ideas/
├── index.html          page body (published version)
├── preview.html        the same page as a full HTML document, for local use
├── css/                one stylesheet per part of the page
├── js/
│   ├── main.js         wires the page together
│   ├── logic.js        filtering, sorting, countdown and dates (no DOM, tested)
│   ├── store.js        shortlist and preferences in localStorage
│   ├── explorer.js     filters, list, detail panel and phone dialog
│   ├── list.js, detail.js, matrix.js, compare.js, sections.js, chrome.js, mascot.js, dom.js
│   └── data/           the ideas by theme, plus tournament rules and dates
└── tests/logic.test.mjs  data and logic tests
```

## Data sources

- Tournament rules: [official rules (PDF), Ministry of Education](https://www.mon.bg/nfs/2026/10/26regl-ns_netit_29102026.pdf)
- Tournament page: [122 ОУ „Николай Лилиев“](https://122ou.com/natsionalen-esenen-turnir-po-informatsionni-tehnologii-dzhon-atanasov-2026-g/)

## Team

Presiyan (PGTenev24).

## AI tools used

The idea research, content and code were written with Claude (Anthropic) and reviewed by the author.
