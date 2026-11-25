/**
 * Тебо, the chalk mascot. Builds an SVG for each pose. Colours come from CSS
 * tokens, so the same drawing reads on paper (light) and on the blackboard (dark).
 * Poses: wave (hello), think (waiting for a choice), cheer (shortlisted),
 * sleepy (nothing found), worried (deadline close), point (call to action).
 */
import { svg } from './dom.js';

/** Body outline: a broken, jagged top and a rounded bottom. Shared by every pose. */
const BODY = 'M46 40L53 31L60 38L67 29L74 37L81 30L88 38L94 33V116Q94 128 82 128H58Q46 128 46 116Z';

/** Eyes, and for "worried" the eyebrows too. */
const EYES = {
  open: '<ellipse class="m-face" cx="62" cy="64" rx="3.2" ry="4"/><ellipse class="m-face" cx="78" cy="64" rx="3.2" ry="4"/>',
  up: '<ellipse class="m-face" cx="63.5" cy="61.5" rx="3.2" ry="4"/><ellipse class="m-face" cx="79.5" cy="61.5" rx="3.2" ry="4"/>',
  happy: '<path class="m-line" d="M58 66q4-6 8 0M74 66q4-6 8 0"/>',
  closed: '<path class="m-line" d="M58 64q4 3.5 8 0M74 64q4 3.5 8 0"/>',
  worried:
    '<ellipse class="m-face" cx="62" cy="65" rx="3.2" ry="4"/><ellipse class="m-face" cx="78" cy="65" rx="3.2" ry="4"/><path class="m-line" d="M56 56l8 3M84 56l-8 3"/>',
};

/** Mouths. */
const MOUTHS = {
  smile: '<path class="m-line" d="M64 76q6 6 12 0"/>',
  open: '<path class="m-face" d="M63 75q7 11 14 0z"/>',
  flat: '<path class="m-line" d="M65 78h10"/>',
  wobble: '<path class="m-line" d="M64 80q3-3 6 0t6 0"/>',
  small: '<ellipse class="m-line" cx="70" cy="78" rx="2.6" ry="2"/>',
};

/** Arms and hands. The shoulders sit at x=46 and x=94. */
const ARMS = {
  rest: '<path class="m-limb" d="M46 86q-9 9-9 20M94 86q9 9 9 20"/>',
  wave: '<path class="m-limb" d="M46 86q-10 9-10 20"/><g class="m-wave"><path class="m-limb" d="M94 82q14-4 18-22"/><circle class="m-hand" cx="113" cy="56" r="4.5"/></g>',
  think: '<path class="m-limb" d="M46 86q-10 9-10 20M94 90q-1 12-12 4"/><circle class="m-hand" cx="80" cy="91" r="4.5"/>',
  cheer: '<path class="m-limb" d="M46 82q-14-4-17-22M94 82q14-4 17-22"/><circle class="m-hand" cx="29" cy="57" r="4.5"/><circle class="m-hand" cx="111" cy="57" r="4.5"/>',
  worried: '<path class="m-limb" d="M46 84q-12 0-10-14M94 84q12 0 10-14"/><circle class="m-hand" cx="36" cy="67" r="4.5"/><circle class="m-hand" cx="104" cy="67" r="4.5"/>',
  point: '<path class="m-limb" d="M46 86q-10 9-10 20M94 84h22"/><circle class="m-hand" cx="120" cy="84" r="4.5"/>',
};

/** Extra marks around the figure. */
const EXTRAS = {
  wave: '<path class="m-extra" d="M121 41q7 7 3 15M127 36q10 10 4 22"/>',
  think: '<text class="m-text" x="104" y="44" font-size="30">?</text>',
  cheer: '<path class="m-spark" d="M18 34l6 6m0-6l-6 6M116 24l6 6m0-6l-6 6M70 8v8m-4-4h8"/>',
  sleepy: '<text class="m-text m-text--soft" x="100" y="42" font-size="20">z</text><text class="m-text m-text--soft" x="112" y="28" font-size="15">z</text>',
  worried: '<path class="m-drop" d="M101 46q4 6 0 9q-4-3 0-9z"/>',
  point: '',
};

/** Which parts each pose uses. */
const POSES = {
  wave: { eyes: 'open', mouth: 'smile', arms: 'wave' },
  think: { eyes: 'up', mouth: 'flat', arms: 'think' },
  cheer: { eyes: 'happy', mouth: 'open', arms: 'cheer' },
  sleepy: { eyes: 'closed', mouth: 'small', arms: 'rest' },
  worried: { eyes: 'worried', mouth: 'wobble', arms: 'worried' },
  point: { eyes: 'open', mouth: 'smile', arms: 'point' },
};

/**
 * SVG markup for one pose. The figure leans a little, like chalk on a ledge.
 * Fill goes first, then the red band, then the outline on top.
 * @param {keyof POSES} pose
 * @returns {string}
 */
export function mascotMarkup(pose = 'wave') {
  const key = pose in POSES ? pose : 'wave';
  const parts = POSES[key];
  return `<svg class="mascot mascot--${key}" viewBox="0 0 140 150" aria-hidden="true" focusable="false">
  <g transform="rotate(-6 70 84)">
    ${EXTRAS[key]}
    <circle class="m-dust" cx="60" cy="22" r="1.6"/><circle class="m-dust" cx="72" cy="17" r="1.2"/><circle class="m-dust" cx="83" cy="23" r="1.4"/>
    <path class="m-body" d="${BODY}"/>
    <rect class="m-band" x="46" y="100" width="48" height="9"/>
    <path class="m-outline" d="${BODY}"/>
    ${EYES[parts.eyes]}
    <circle class="m-cheek" cx="55.5" cy="73" r="3.6"/><circle class="m-cheek" cx="84.5" cy="73" r="3.6"/>
    ${MOUTHS[parts.mouth]}
    ${ARMS[parts.arms]}
    <path class="m-limb" d="M62 128v13h-7M78 128v13h7"/>
  </g>
</svg>`;
}

/**
 * The mascot as a DOM node.
 * @param {keyof POSES} pose
 * @returns {Element}
 */
export function mascot(pose) {
  return svg(mascotMarkup(pose));
}

/**
 * Swap the pose of the mascot inside a container.
 * @param {Element|null} container
 * @param {keyof POSES} pose
 */
export function setPose(container, pose) {
  if (!container) return;
  container.replaceChildren(mascot(pose));
}
