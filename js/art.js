// Line drawings for the "What I can do" cards: a dev board on Wi-Fi,
// a humanoid robot and a smartwatch with live health readings.
// Drawn in the board's palette; motion lives in css/site.css (.art-*).
const ART = {
  cpu: `
<svg class="art art-board" viewBox="0 0 240 140" aria-hidden="true">
  <g class="art-wifi">
    <path d="M96 30a14 14 0 0 1 20 0" /><path d="M90 24a22 22 0 0 1 32 0" /><path d="M84 18a30 30 0 0 1 44 0" />
  </g>
  <rect class="art-line" x="44" y="40" width="152" height="80" rx="8" />
  <rect class="art-fill" x="34" y="68" width="14" height="22" rx="3" />
  <g class="art-pins">
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${60 + i * 11}" y="44" width="5" height="5" rx="1" /><rect x="${60 + i * 11}" y="111" width="5" height="5" rx="1" />`).join('')}
  </g>
  <rect class="art-line art-strong" x="80" y="56" width="52" height="44" rx="4" />
  <path class="art-line" d="M86 62h40M86 62v8h8v-8M98 62v8h8v-8M110 62v8h8v-8" />
  <text class="art-text" x="106" y="90" text-anchor="middle">ESP32</text>
  <path class="art-trace" d="M132 78h20l8-8h20" />
  <path class="art-trace art-pulse" d="M132 78h20l8-8h20" />
  <circle class="art-led art-led-a" cx="168" cy="92" r="3.5" />
  <circle class="art-led art-led-b" cx="180" cy="92" r="3.5" />
  <rect class="art-line" x="150" y="98" width="38" height="12" rx="2" />
</svg>`,
  bot: `
<svg class="art art-humanoid" viewBox="0 0 240 140" aria-hidden="true">
  <g class="art-body">
    <line class="art-line" x1="120" y1="10" x2="120" y2="20" />
    <circle class="art-led art-antenna" cx="120" cy="8" r="3.5" />
    <rect class="art-line art-strong" x="98" y="20" width="44" height="32" rx="9" />
    <rect class="art-fill" x="104" y="28" width="32" height="14" rx="7" />
    <g class="art-eyes"><circle cx="113" cy="35" r="3" /><circle cx="127" cy="35" r="3" /></g>
    <rect class="art-line" x="114" y="52" width="12" height="6" />
    <rect class="art-line art-strong" x="96" y="58" width="48" height="40" rx="6" />
    <rect class="art-line" x="108" y="66" width="24" height="16" rx="3" />
    <g class="art-chest"><circle cx="114" cy="74" r="2" /><circle cx="120" cy="74" r="2" /><circle cx="126" cy="74" r="2" /></g>
    <path class="art-line" d="M108 90h24" />
    <g class="art-arm art-arm-r"><path class="art-line art-strong" d="M144 62l14 18" /><path class="art-line art-strong" d="M158 80l2 16" /><circle class="art-line" cx="160" cy="99" r="3" /></g>
    <g class="art-arm art-arm-l"><path class="art-line art-strong" d="M96 62l-14 14" /><path class="art-line art-strong" d="M82 76l-6-18" /><circle class="art-line" cx="75" cy="55" r="3" /></g>
    <path class="art-line art-strong" d="M108 98v28h-8M132 98v28h8" />
  </g>
  <path class="art-line art-ground" d="M70 130h100" />
</svg>`,
  activity: `
<svg class="art art-watch" viewBox="0 0 240 140" aria-hidden="true">
  <path class="art-fill" d="M98 6h44l4 20H94zM94 114h52l-4 20H98z" />
  <rect class="art-line art-strong" x="78" y="22" width="84" height="96" rx="22" />
  <rect class="art-line" x="162" y="56" width="5" height="16" rx="2" />
  <rect class="art-screen" x="86" y="30" width="68" height="80" rx="15" />
  <path class="art-heart" d="M99 47c-3-4-9-2-9 3 0 4 9 9 9 9s9-5 9-9c0-5-6-7-9-3z" />
  <text class="art-bpm" x="112" y="56">72</text>
  <text class="art-unit" x="135" y="56">bpm</text>
  <svg x="90" y="62" width="60" height="22" viewBox="0 0 60 22">
    <path class="art-wave" d="M0 13h8l3-4 3 4h4l2 5 3-16 3 14 2-3h12l3-4 3 4h4l2 5 3-16 3 14 2-3h12l3-4 3 4h4l2 5 3-16 3 14 2-3h12" />
  </svg>
  <circle class="art-ring-bg" cx="100" cy="96" r="6" />
  <circle class="art-ring" cx="100" cy="96" r="6" pathLength="100" />
  <text class="art-steps" x="111" y="99">8,412</text>
</svg>`
};
