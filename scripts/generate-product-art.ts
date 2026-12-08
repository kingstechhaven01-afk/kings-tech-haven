/**
 * Generates clean vector "studio render" placeholder images for the sample catalogue
 * into public/products. Replace them with real product photos from Admin → Products.
 * Run: npx tsx scripts/generate-product-art.ts
 */
import { mkdirSync, writeFileSync } from "fs";
import path from "path";

type Finish = { body: string; body2: string; edge: string; accent?: string };
const FINISH: Record<string, Finish> = {
  silver: { body: "#e9ebf0", body2: "#c9cdd6", edge: "#a9aebb" },
  spacegrey: { body: "#6b6f78", body2: "#3f424a", edge: "#2b2d33" },
  black: { body: "#2a2c33", body2: "#111216", edge: "#000" },
  navy: { body: "#1c2a6b", body2: "#0b1340", edge: "#060a26" },
  blue: { body: "#7fa6d9", body2: "#4c74b0", edge: "#2f548c" },
  titanium: { body: "#cfc6b8", body2: "#9f9686", edge: "#7d7466" },
  violet: { body: "#a993e6", body2: "#6e55c4", edge: "#4b3596" },
  green: { body: "#9fc2a8", body2: "#5f8a6d", edge: "#3f6a4c" },
  white: { body: "#ffffff", body2: "#e3e6ee", edge: "#c3c8d4" },
  gold: { body: "#efd9b4", body2: "#cfae7a", edge: "#a88754" },
  red: { body: "#e05561", body2: "#a92633", edge: "#7a1520" },
};

const screen = (id: string, hue: "blue" | "violet" | "game" = "blue") => {
  const stops =
    hue === "game"
      ? ["#0b0f2e", "#3a0ca3", "#f72585"]
      : hue === "violet"
        ? ["#0d0b3a", "#5b21d6", "#a78bfa"]
        : ["#020a3d", "#1d3fd6", "#7dd3fc"];
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${stops[0]}"/><stop offset=".55" stop-color="${stops[1]}"/><stop offset="1" stop-color="${stops[2]}"/></linearGradient>`;
};
const wave = (x: number, y: number, w: number, h: number, op = 0.55) =>
  `<path d="M${x} ${y + h * 0.75} C ${x + w * 0.25} ${y + h * 0.35}, ${x + w * 0.55} ${y + h * 0.95}, ${x + w} ${y + h * 0.4} L ${x + w} ${y + h} L ${x} ${y + h} Z" fill="#fff" opacity="${op * 0.25}"/><path d="M${x} ${y + h * 0.55} C ${x + w * 0.3} ${y + h * 0.15}, ${x + w * 0.6} ${y + h * 0.85}, ${x + w} ${y + h * 0.25}" stroke="#fff" stroke-opacity="${op}" stroke-width="3" fill="none"/>`;
const shadow = (cx: number, cy: number, rx: number, ry = 18) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#shadow)"/>`;
const defsCommon = `<radialGradient id="shadow"><stop offset="0" stop-color="#00084F" stop-opacity=".28"/><stop offset="1" stop-color="#00084F" stop-opacity="0"/></radialGradient>`;
const metal = (id: string, f: Finish, vertical = false) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${f.body2}"/><stop offset=".18" stop-color="${f.body}"/><stop offset=".82" stop-color="${f.body}"/><stop offset="1" stop-color="${f.body2}"/></linearGradient>`;

const wrap = (inner: string, defs: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800"><defs>${defsCommon}${defs}</defs>${inner}</svg>`;

function laptop(f: Finish, hue: "blue" | "violet" | "game" = "blue", gaming = false) {
  const d = screen("scr", hue) + metal("lid", f) + metal("base", f, true);
  const keys = Array.from({ length: 5 }, (_, r) =>
    `<rect x="${190 + r * 6}" y="${560 + r * 14}" width="${420 - r * 12}" height="9" rx="3" fill="${gaming ? "#151726" : f.body2}" opacity=".7"/>`,
  ).join("");
  const rgb = gaming
    ? `<rect x="180" y="556" width="440" height="80" rx="6" fill="none" stroke="url(#rgb)" stroke-width="2" opacity=".8"/><linearGradient id="rgb"><stop offset="0" stop-color="#152CFF"/><stop offset=".5" stop-color="#7200FF"/><stop offset="1" stop-color="#ff2bd6"/></linearGradient>`
    : "";
  return wrap(
    `${shadow(400, 690, 330)}
    <rect x="150" y="160" width="500" height="340" rx="18" fill="${f.edge}"/>
    <rect x="158" y="168" width="484" height="324" rx="12" fill="#05060f"/>
    <rect x="172" y="182" width="456" height="296" rx="4" fill="url(#scr)"/>${wave(172, 182, 456, 296)}
    <circle cx="400" cy="175" r="3" fill="#333"/>
    <path d="M110 520 L690 520 L740 660 Q742 672 728 672 L72 672 Q58 672 60 660 Z" fill="url(#base)"/>
    <path d="M60 660 L740 660 Q742 680 720 684 L80 684 Q58 680 60 660Z" fill="${f.body2}"/>
    <rect x="150" y="500" width="500" height="22" rx="4" fill="${f.body2}"/>
    ${keys}${rgb}
    <rect x="335" y="636" width="130" height="18" rx="5" fill="${f.body2}" opacity=".5"/>`,
    d,
  );
}

function phone(f: Finish, hue: "blue" | "violet" = "blue", cameras = 3, fold = false) {
  const d = screen("scr", hue) + metal("frame", f);
  const camBlock =
    cameras >= 3
      ? `<rect x="470" y="140" width="120" height="120" rx="30" fill="${f.body2}" opacity=".85"/><circle cx="502" cy="172" r="22" fill="#111"/><circle cx="558" cy="172" r="22" fill="#111"/><circle cx="502" cy="228" r="22" fill="#111"/><circle cx="502" cy="172" r="10" fill="#26315e"/><circle cx="558" cy="172" r="10" fill="#26315e"/><circle cx="502" cy="228" r="10" fill="#26315e"/><circle cx="558" cy="228" r="7" fill="#f8f3d0"/>`
      : `<circle cx="500" cy="170" r="24" fill="#111" stroke="${f.edge}" stroke-width="4"/><circle cx="500" cy="230" r="24" fill="#111" stroke="${f.edge}" stroke-width="4"/>`;
  return wrap(
    `${shadow(400, 712, 220, 16)}
    <g transform="rotate(-8 300 420)"><rect x="160" y="110" width="270" height="560" rx="46" fill="${f.edge}"/><rect x="168" y="118" width="254" height="544" rx="40" fill="#05060f"/>
    <rect x="178" y="128" width="234" height="524" rx="32" fill="url(#scr)"/>${wave(178, 300, 234, 352)}
    <rect x="262" y="140" width="66" height="18" rx="9" fill="#05060f"/>
    ${fold ? `<line x1="295" y1="128" x2="295" y2="652" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>` : ""}</g>
    <g transform="rotate(6 520 420)"><rect x="410" y="110" width="270" height="560" rx="46" fill="url(#frame)"/><rect x="418" y="118" width="254" height="544" rx="40" fill="${f.body}"/>
    ${camBlock}</g>`,
    d,
  );
}

function tablet(f: Finish, hue: "blue" | "violet" = "violet", pen = false) {
  const d = screen("scr", hue);
  return wrap(
    `${shadow(400, 700, 300)}
    <rect x="130" y="150" width="540" height="520" rx="38" fill="${f.edge}"/>
    <rect x="140" y="160" width="520" height="500" rx="30" fill="#05060f"/>
    <rect x="160" y="180" width="480" height="460" rx="14" fill="url(#scr)"/>${wave(160, 300, 480, 340)}
    <circle cx="400" cy="170" r="4" fill="#222"/>
    ${pen ? `<rect x="684" y="210" width="18" height="380" rx="9" fill="${FINISH.white.body}" stroke="#d5d9e4"/><path d="M684 590 L702 590 L693 620 Z" fill="#cfd4e0"/>` : ""}`,
    d,
  );
}

function headphones(f: Finish) {
  const d = metal("cup", f, true);
  return wrap(
    `${shadow(400, 700, 260)}
    <path d="M200 430 C 200 200, 600 200, 600 430" fill="none" stroke="${f.edge}" stroke-width="40" stroke-linecap="round"/>
    <path d="M200 430 C 200 220, 600 220, 600 430" fill="none" stroke="${f.body}" stroke-width="26" stroke-linecap="round"/>
    <rect x="130" y="400" width="150" height="250" rx="70" fill="url(#cup)"/><rect x="250" y="430" width="50" height="190" rx="22" fill="${f.body2}"/>
    <rect x="520" y="400" width="150" height="250" rx="70" fill="url(#cup)"/><rect x="500" y="430" width="50" height="190" rx="22" fill="${f.body2}"/>
    <rect x="175" y="470" width="8" height="40" rx="4" fill="#fff" opacity=".35"/>`,
    d,
  );
}

function earbuds(f: Finish) {
  return wrap(
    `${shadow(400, 690, 240)}
    <rect x="220" y="360" width="360" height="300" rx="110" fill="${f.body}" stroke="${f.body2}" stroke-width="4"/>
    <path d="M222 470 L578 470" stroke="${f.body2}" stroke-width="3"/>
    <circle cx="400" cy="560" r="7" fill="#7dd87d"/>
    <g transform="translate(270 180) rotate(-18)"><ellipse cx="50" cy="60" rx="48" ry="56" fill="${f.body}" stroke="${f.body2}" stroke-width="3"/><rect x="36" y="100" width="32" height="130" rx="16" fill="${f.body}" stroke="${f.body2}" stroke-width="3"/></g>
    <g transform="translate(430 170) rotate(16)"><ellipse cx="50" cy="60" rx="48" ry="56" fill="${f.body}" stroke="${f.body2}" stroke-width="3"/><rect x="36" y="100" width="32" height="130" rx="16" fill="${f.body}" stroke="${f.body2}" stroke-width="3"/></g>`,
    "",
  );
}

function watch(f: Finish) {
  return wrap(
    `${shadow(400, 720, 160)}
    <rect x="320" y="70" width="160" height="230" rx="40" fill="${f.body2}"/><rect x="320" y="500" width="160" height="230" rx="40" fill="${f.body2}"/>
    <rect x="270" y="240" width="260" height="320" rx="70" fill="${f.edge}"/>
    <rect x="282" y="252" width="236" height="296" rx="60" fill="#05060f"/>
    <text x="400" y="390" font-family="Arial" font-weight="700" font-size="84" fill="#fff" text-anchor="middle">10:09</text>
    <text x="400" y="450" font-family="Arial" font-size="28" fill="#7dd3fc" text-anchor="middle">MON 7</text>
    <circle cx="340" cy="500" r="14" fill="none" stroke="#ff375f" stroke-width="6"/><circle cx="400" cy="500" r="14" fill="none" stroke="#a6ff00" stroke-width="6"/><circle cx="460" cy="500" r="14" fill="none" stroke="#29d4ff" stroke-width="6"/>
    <rect x="528" y="330" width="22" height="60" rx="8" fill="${f.body2}"/>`,
    "",
  );
}

function desktop(f: Finish) {
  const d = screen("scr", "game");
  return wrap(
    `${shadow(400, 720, 260)}
    <rect x="230" y="110" width="340" height="600" rx="22" fill="${f.body2}"/>
    <rect x="245" y="125" width="310" height="570" rx="14" fill="url(#scr)" opacity=".9"/>
    <rect x="265" y="150" width="270" height="520" rx="8" fill="#05060f" opacity=".55"/>
    <circle cx="400" cy="260" r="70" fill="none" stroke="#7200FF" stroke-width="8" opacity=".9"/><circle cx="400" cy="260" r="40" fill="none" stroke="#152CFF" stroke-width="6"/>
    <circle cx="400" cy="440" r="70" fill="none" stroke="#7200FF" stroke-width="8" opacity=".9"/><circle cx="400" cy="440" r="40" fill="none" stroke="#152CFF" stroke-width="6"/>
    <rect x="300" y="560" width="200" height="60" rx="8" fill="#1c1e2c" stroke="#ff2bd6" stroke-width="2"/>
    <rect x="245" y="125" width="310" height="570" rx="14" fill="none" stroke="#fff" stroke-opacity=".25"/>`,
    d,
  );
}

function monitor(f: Finish, hue: "blue" | "game" = "blue", curved = false) {
  const d = screen("scr", hue);
  return wrap(
    `${shadow(400, 700, 220)}
    <path d="M70 ${curved ? 150 : 130} Q400 ${curved ? 110 : 130} 730 ${curved ? 150 : 130} L730 520 Q400 ${curved ? 500 : 520} 70 520 Z" fill="${f.edge}"/>
    <path d="M84 ${curved ? 162 : 144} Q400 ${curved ? 124 : 144} 716 ${curved ? 162 : 144} L716 506 Q400 ${curved ? 488 : 506} 84 506 Z" fill="url(#scr)"/>${wave(84, 260, 632, 246, 0.45)}
    <rect x="370" y="520" width="60" height="140" fill="${f.body2}"/><path d="M260 690 Q400 650 540 690 Z" fill="${f.body2}"/><rect x="260" y="684" width="280" height="12" rx="6" fill="${f.edge}"/>`,
    d,
  );
}

function mouse(f: Finish) {
  return wrap(
    `${shadow(400, 690, 170)}
    <path d="M400 150 C 540 150, 560 300, 560 450 C 560 600, 480 680, 400 680 C 320 680, 240 600, 240 450 C 240 300, 260 150, 400 150 Z" fill="${f.body}" stroke="${f.edge}" stroke-width="5"/>
    <path d="M400 150 L400 340" stroke="${f.edge}" stroke-width="4"/><rect x="386" y="220" width="28" height="70" rx="14" fill="${f.body2}"/>
    <path d="M248 420 C 300 450, 500 450, 552 420" stroke="url(#rgb)" stroke-width="6" fill="none"/><linearGradient id="rgb"><stop offset="0" stop-color="#152CFF"/><stop offset="1" stop-color="#7200FF"/></linearGradient>`,
    "",
  );
}

function keyboard(f: Finish) {
  const keys = [];
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 14; c++) keys.push(`<rect x="${112 + c * 41}" y="${318 + r * 41}" width="35" height="35" rx="6" fill="${f.body}" stroke="${f.edge}" stroke-width="1.5"/>`);
  return wrap(
    `${shadow(400, 560, 340, 16)}
    <rect x="90" y="296" width="620" height="240" rx="22" fill="${f.body2}"/>${keys.join("")}
    <rect x="96" y="300" width="608" height="232" rx="18" fill="none" stroke="url(#rgb)" stroke-width="3"/><linearGradient id="rgb"><stop offset="0" stop-color="#152CFF"/><stop offset=".5" stop-color="#7200FF"/><stop offset="1" stop-color="#ff2bd6"/></linearGradient>`,
    "",
  );
}

function controller(f: Finish) {
  return wrap(
    `${shadow(400, 640, 280)}
    <path d="M220 300 L580 300 C 680 300, 720 420, 740 540 C 755 630, 680 660, 630 600 L560 520 L240 520 L170 600 C 120 660, 45 630, 60 540 C 80 420, 120 300, 220 300 Z" fill="${f.body}" stroke="${f.edge}" stroke-width="5"/>
    <rect x="215" y="365" width="26" height="80" rx="5" fill="${f.edge}"/><rect x="188" y="392" width="80" height="26" rx="5" fill="${f.edge}"/>
    <circle cx="590" cy="370" r="16" fill="#152CFF"/><circle cx="630" cy="405" r="16" fill="#e04354"/><circle cx="550" cy="405" r="16" fill="#7200FF"/><circle cx="590" cy="440" r="16" fill="#2fbf71"/>
    <circle cx="320" cy="465" r="38" fill="${f.edge}"/><circle cx="480" cy="465" r="38" fill="${f.edge}"/><circle cx="320" cy="465" r="26" fill="${f.body2}"/><circle cx="480" cy="465" r="26" fill="${f.body2}"/>
    <rect x="370" y="330" width="60" height="22" rx="11" fill="${f.body2}"/>`,
    "",
  );
}

function powerbank(f: Finish) {
  return wrap(
    `${shadow(400, 700, 200)}
    <g transform="rotate(-10 400 420)"><rect x="270" y="130" width="260" height="540" rx="40" fill="${f.body}" stroke="${f.edge}" stroke-width="5"/>
    <rect x="300" y="170" width="200" height="60" rx="12" fill="#05060f"/><text x="400" y="212" font-family="Arial" font-weight="700" font-size="34" fill="#7dd3fc" text-anchor="middle">100%</text>
    <rect x="360" y="640" width="80" height="14" rx="7" fill="${f.edge}"/></g>`,
    "",
  );
}

function speaker(f: Finish) {
  const d = metal("spk", f);
  return wrap(
    `${shadow(400, 710, 200)}
    <rect x="260" y="150" width="280" height="540" rx="130" fill="url(#spk)"/>
    <rect x="260" y="150" width="280" height="540" rx="130" fill="none" stroke="${f.edge}" stroke-width="4"/>
    ${Array.from({ length: 16 }, (_, i) => `<line x1="282" y1="${220 + i * 26}" x2="518" y2="${220 + i * 26}" stroke="${f.body2}" stroke-width="3" opacity=".6"/>`).join("")}
    <ellipse cx="400" cy="660" rx="110" ry="14" fill="#152CFF" opacity=".75"/>`,
    d,
  );
}

function ssd(f: Finish) {
  return wrap(
    `${shadow(400, 640, 260)}
    <g transform="rotate(-12 400 400)"><rect x="160" y="270" width="480" height="300" rx="34" fill="${f.body}" stroke="${f.edge}" stroke-width="5"/>
    <rect x="200" y="310" width="400" height="220" rx="20" fill="${f.body2}" opacity=".5"/><text x="400" y="440" font-family="Arial" font-weight="800" font-size="62" fill="${f.edge}" text-anchor="middle">SSD</text>
    <rect x="628" y="390" width="20" height="60" rx="5" fill="${f.edge}"/></g>`,
    "",
  );
}

function charger(f: Finish) {
  return wrap(
    `${shadow(400, 690, 180)}
    <rect x="290" y="260" width="220" height="400" rx="46" fill="${f.body}" stroke="${f.edge}" stroke-width="5"/>
    <rect x="335" y="150" width="30" height="120" rx="8" fill="#b8bcc7"/><rect x="435" y="150" width="30" height="120" rx="8" fill="#b8bcc7"/>
    <rect x="360" y="560" width="80" height="26" rx="10" fill="${f.edge}"/><text x="400" y="440" font-family="Arial" font-weight="700" font-size="56" fill="${f.body2}" text-anchor="middle">65W</text>`,
    "",
  );
}

function router(f: Finish) {
  return wrap(
    `${shadow(400, 660, 300)}
    <rect x="130" y="440" width="540" height="200" rx="36" fill="${f.body}" stroke="${f.edge}" stroke-width="5"/>
    ${[200, 320, 480, 600].map((x, i) => `<rect x="${x - 14}" y="${150 + (i % 2) * 40}" width="28" height="${300 - (i % 2) * 40}" rx="14" fill="${f.body2}"/>`).join("")}
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${290 + i * 55}" cy="580" r="9" fill="#2fbf71" opacity="${1 - i * 0.12}"/>`).join("")}`,
    "",
  );
}

function consoleBox(f: Finish) {
  return wrap(
    `${shadow(400, 700, 230)}
    <path d="M300 110 Q380 100 400 200 L400 690 L290 690 Q250 690 255 640 Z" fill="${f.body}" stroke="${f.edge}" stroke-width="4"/>
    <path d="M500 110 Q420 100 400 200 L400 690 L510 690 Q550 690 545 640 Z" fill="${f.body}" stroke="${f.edge}" stroke-width="4"/>
    <rect x="370" y="200" width="60" height="490" fill="#11131c"/><rect x="384" y="210" width="32" height="470" fill="#152CFF" opacity=".55"/>`,
    "",
  );
}

const ART: Record<string, string> = {
  // laptops
  "laptop-silver": laptop(FINISH.silver),
  "laptop-spacegrey": laptop(FINISH.spacegrey),
  "laptop-black": laptop(FINISH.black, "violet"),
  "laptop-navy": laptop(FINISH.navy),
  "laptop-gold": laptop(FINISH.gold, "violet"),
  "laptop-gaming": laptop(FINISH.black, "game", true),
  "laptop-gaming-grey": laptop(FINISH.spacegrey, "game", true),
  // phones
  "phone-titanium": phone(FINISH.titanium),
  "phone-black": phone(FINISH.black, "violet"),
  "phone-blue": phone(FINISH.blue),
  "phone-violet": phone(FINISH.violet, "violet", 2),
  "phone-green": phone(FINISH.green, "blue", 2),
  "phone-white": phone(FINISH.white, "violet", 2),
  "phone-fold": phone(FINISH.navy, "violet", 3, true),
  "phone-red": phone(FINISH.red, "blue", 2),
  // tablets
  "tablet-silver": tablet(FINISH.silver, "violet", true),
  "tablet-spacegrey": tablet(FINISH.spacegrey, "blue"),
  "tablet-black": tablet(FINISH.black, "violet", true),
  "tablet-blue": tablet(FINISH.blue, "blue"),
  // gaming
  "desktop-gaming": desktop(FINISH.black),
  "desktop-white": desktop(FINISH.white),
  "monitor-curved": monitor(FINISH.black, "game", true),
  "monitor-flat": monitor(FINISH.silver, "blue"),
  "controller-white": controller(FINISH.white),
  "controller-black": controller(FINISH.black),
  "console-white": consoleBox(FINISH.white),
  // accessories
  "headphones-black": headphones(FINISH.black),
  "headphones-silver": headphones(FINISH.silver),
  "headphones-navy": headphones(FINISH.navy),
  "earbuds-white": earbuds(FINISH.white),
  "earbuds-black": earbuds(FINISH.black),
  "watch-black": watch(FINISH.black),
  "watch-silver": watch(FINISH.silver),
  "mouse-black": mouse(FINISH.black),
  "mouse-grey": mouse(FINISH.spacegrey),
  "keyboard-black": keyboard(FINISH.black),
  "keyboard-white": keyboard(FINISH.white),
  "powerbank-black": powerbank(FINISH.black),
  "powerbank-white": powerbank(FINISH.white),
  "speaker-navy": speaker(FINISH.navy),
  "speaker-black": speaker(FINISH.black),
  "ssd-black": ssd(FINISH.black),
  "ssd-silver": ssd(FINISH.silver),
  "charger-white": charger(FINISH.white),
  "router-white": router(FINISH.white),
};

const out = path.join(process.cwd(), "public", "products");
mkdirSync(out, { recursive: true });
for (const [name, svg] of Object.entries(ART)) writeFileSync(path.join(out, `${name}.svg`), svg);
console.log(`Generated ${Object.keys(ART).length} images in public/products`);
