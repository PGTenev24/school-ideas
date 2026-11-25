/**
 * Environment ideas: classroom air and shade for schoolyards.
 * Ratings are estimates from the brainstorm, not measurements.
 */

/** @type {import('./index.js').Idea[]} */
export const environmentIdeas = [
  {
    id: 'provetri',
    name: 'Проветри!',
    theme: 'environment',
    rank: 13,
    pitch: 'Classroom CO₂ sensor and model that says when to open the window.',
    school: { level: 'direct', note: 'Every classroom.' },
    ceiling: 3,
    risk: 3,
    crowded: { level: 'no', note: '' },
    tech: ['ESP32', 'CO₂ sensor', 'IoT'],
    problem: 'Classroom air goes stale during a lesson, and nobody can see it until someone opens the window.',
    how: [
      'An ESP32 board with a CO₂ sensor (about €30) sends readings to the website.',
      'A model of how CO₂ builds up from the number of people, the room volume and the air exchange predicts the next minutes.',
      'When the level passes about 1000 ppm, a common guideline, the screen says “Open the window”.',
    ],
    must: ['Sensor readings', 'A live chart', 'The open-the-window alert'],
    should: ['The build-up model', 'Several classrooms on one dashboard'],
    could: ['A weekly report per room'],
    jury: 'Breathe near the sensor and watch the chart and the alert react.',
    hard: 'The hardware has to arrive in time and work reliably.',
    proof: 'Compare the model’s prediction with real readings during one lesson.',
    risks: ['The hardware must be ordered today.', 'It also fits the distributed category (IoT), where you would face grades 11–12.'],
    spike: 'Order the sensor now; meanwhile fit the model to one classroom’s volume and headcount.',
    basis: ['CO₂ monitoring in classrooms', 'A simple room ventilation model'],
    route: 'The school’s management and the parents’ board.',
  },
  {
    id: 'syanka',
    name: 'Сянка',
    theme: 'environment',
    rank: 19,
    pitch: 'Heat map of the town, and where new trees would help schools most.',
    school: { level: 'indirect', note: 'Ranks schoolyards, kindergartens and bus stops first.' },
    ceiling: 2,
    risk: 3,
    crowded: { level: 'no', note: '' },
    tech: ['Satellite data', 'Maps'],
    problem: 'Paved schoolyards and bus stops get very hot in summer, and it isn’t obvious where new trees would help most.',
    how: [
      'Summer surface temperatures come from Landsat thermal images (free from USGS).',
      'Places are scored by heat and by who uses them: schools, kindergartens and bus stops first.',
      'The map suggests where new trees would help most.',
    ],
    must: ['Heat map', 'Priority list', 'Schools on the map'],
    should: ['A before-and-after estimate for a planted tree line'],
    could: ['Suggestions from residents'],
    jury: 'Show the hottest schoolyard in Burgas next to a shaded one.',
    hard: 'Processing satellite data and explaining its limits: it measures surfaces, not the air.',
    proof: 'Compare the hot spots with what you know on the ground, and state the limits.',
    risks: ['The school link is indirect.', 'Satellite processing takes time to learn.'],
    spike: 'Download one summer Landsat scene of Burgas and map the surface temperature near three schools.',
    basis: ['Landsat thermal data', 'Urban heat island maps'],
    route: 'The municipality’s greening plans.',
  },
];
