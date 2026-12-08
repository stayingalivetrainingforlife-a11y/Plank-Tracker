/* Hand-drawn SVG form animations. Each scene is a small stick figure on a mat,
   animated with CSS keyframes (see styles.css). No images, no network. */

function svgOpen(cls) {
  return `<svg class="demo-svg ${cls || ''}" viewBox="0 0 400 240" role="img" aria-label="Exercise form animation">`;
}
const MAT = `<rect class="mat" x="20" y="196" width="360" height="14" rx="7"/>`;
const FLOOR = `<line class="floor" x1="30" y1="197" x2="370" y2="197"/>`;

const SCENES = {
  frontplank: (m) => svgOpen(m) + MAT + `
    <g class="hips">
      <circle class="head" cx="88" cy="146" r="16"/>
      <path class="torso" d="M108 158 L290 178"/>
      <path class="limb" d="M290 178 L362 190"/>
      <path class="limb" d="M288 182 L358 196"/>
    </g>
    <path class="limb" d="M110 160 L112 196"/>
    <path class="limb" d="M112 196 L168 196"/>`,

  sideplank: (m) => svgOpen(m) + MAT + `
    <path class="limb" d="M132 196 L132 140"/>
    <path class="limb" d="M120 196 L120 140"/>
    <g class="lift">
      <circle class="head" cx="128" cy="112" r="15"/>
      <path class="torso" d="M128 130 L268 168"/>
      <path class="limb" d="M180 145 L184 104"/>
      <path class="limb" d="M268 168 L306 190"/>
      <path class="limb" d="M262 176 L300 198"/>
    </g>`,

  deadbug: (m) => svgOpen(m) + MAT + `
    <circle class="head" cx="88" cy="164" r="15"/>
    <path class="torso" d="M106 172 L236 172"/>
    <path class="limb" d="M120 176 L140 196"/>
    <g class="move-a">
      <path class="limb" d="M132 162 L132 108"/>
      <path class="limb" d="M230 168 L282 132"/>
    </g>
    <g class="move-b">
      <path class="limb" d="M220 162 L220 106"/>
      <path class="limb" d="M230 168 L172 134"/>
    </g>`,

  birddog: (m) => svgOpen(m) + MAT + `
    <g class="hips">
      <circle class="head" cx="86" cy="142" r="15"/>
      <path class="torso" d="M104 158 L258 168"/>
    </g>
    <path class="limb" d="M116 164 L114 196"/>
    <path class="limb" d="M252 170 L254 196"/>
    <path class="limb" d="M256 172 L296 196"/>
    <g class="move-a">
      <path class="limb" d="M120 158 L76 128"/>
    </g>
    <g class="move-b">
      <path class="limb" d="M254 168 L330 140"/>
    </g>`,

  bridge: (m) => svgOpen(m) + MAT + `
    <circle class="head" cx="88" cy="178" r="15"/>
    <g class="lift">
      <path class="torso" d="M106 184 L236 168"/>
      <path class="limb" d="M236 168 L292 196"/>
    </g>
    <path class="limb" d="M118 188 L136 196"/>
    <path class="limb" d="M290 190 L292 196"/>`,

  taps: (m) => svgOpen(m) + MAT + `
    <g class="hips">
      <circle class="head" cx="88" cy="140" r="15"/>
      <path class="torso" d="M108 154 L268 170"/>
    </g>
    <path class="limb" d="M270 172 L318 196"/>
    <path class="limb" d="M116 158 L118 196"/>
    <g class="tap">
      <path class="limb" d="M138 160 L140 196"/>
    </g>
    <path class="limb" d="M264 172 L268 196"/>`,

  reachout: (m) => svgOpen(m) + MAT + `
    <g class="hips">
      <circle class="head" cx="88" cy="146" r="16"/>
      <path class="torso" d="M108 158 L290 178"/>
      <path class="limb" d="M290 178 L362 190"/>
    </g>
    <path class="limb" d="M110 160 L112 196"/>
    <path class="limb" d="M112 196 L168 196"/>
    <g class="slide">
      <path class="limb" d="M150 178 L200 180"/>
    </g>`,

  march: () => svgOpen() + FLOOR + `
    <g class="breathe">
      <circle class="head" cx="200" cy="58" r="16"/>
      <path class="torso" d="M200 78 L200 148"/>
    </g>
    <g class="move-a"><path class="limb" d="M200 148 L178 196"/></g>
    <g class="move-b"><path class="limb" d="M200 148 L222 196"/></g>
    <g class="move-b"><path class="limb" d="M200 92 L226 118"/></g>
    <g class="move-a"><path class="limb" d="M200 92 L174 118"/></g>`,

  catcow: () => svgOpen() + MAT + `
    <circle class="head" cx="80" cy="150" r="15">
      <animate attributeName="cy" values="150;136;150" dur="3.2s" repeatCount="indefinite"/>
    </circle>
    <path class="torso" d="M100 160 Q170 168 244 162">
      <animate attributeName="d" values="M100 160 Q170 168 244 162; M100 158 Q170 132 244 156; M100 160 Q170 168 244 162" dur="3.2s" repeatCount="indefinite"/>
    </path>
    <path class="limb" d="M112 166 L110 196"/>
    <path class="limb" d="M238 166 L240 196"/>
    <path class="limb" d="M236 168 L292 196"/>`,

  rest: () => svgOpen() + MAT + `
    <circle class="head" cx="150" cy="168" r="15"/>
    <path class="torso" d="M168 176 L236 176"/>
    <path class="limb" d="M236 176 L286 194"/>
    <path class="limb" d="M180 180 L216 196"/>
    <g class="breathe">
      <circle class="cue-dot" cx="318" cy="120" r="9"/>
    </g>
    <text x="318" y="96" text-anchor="middle" fill="#93a3c4" font-size="15" font-weight="600">breathe</text>`
};

function renderAnim(exKey, target, mistake) {
  if (!target) return;
  const draw = SCENES[exKey] || SCENES.rest;
  target.innerHTML = draw(mistake ? "mistake" : "");
}

/* Exercises where the "wrong way" demo is worth showing */
const MISTAKE_AVAILABLE = { frontplank: "Sagging hips — glutes off, tailbone dropped", sideplank: "Hips dropped — the hold is doing nothing" };
