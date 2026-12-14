import { SvgXml } from "react-native-svg";

const gradients = `
<linearGradient id="table" x1="12%" y1="0%" x2="79%" y2="100%"><stop offset="0" stop-color="rgba(170,138,110,1)"/><stop offset="0.43" stop-color="rgba(93,68,61,1)"/><stop offset="1" stop-color="rgba(44,36,41,1)"/></linearGradient>
<linearGradient id="sky" x2="0%" y2="100%"><stop offset="0" stop-color="rgba(83,125,169,1)"/><stop offset="0.55" stop-color="rgba(196,176,164,1)"/><stop offset="1" stop-color="rgba(224,152,113,1)"/></linearGradient>
<linearGradient id="water" x2="0%" y2="100%"><stop offset="0" stop-color="rgba(171,161,162,1)"/><stop offset="1" stop-color="rgba(33,66,76,1)"/></linearGradient>
<linearGradient id="ridge" x2="82%" y2="100%"><stop offset="0" stop-color="rgba(180,170,171,1)"/><stop offset="0.45" stop-color="rgba(120,118,136,1)"/><stop offset="1" stop-color="rgba(61,76,98,1)"/></linearGradient>
<linearGradient id="display" x2="100%" y2="100%"><stop offset="0" stop-color="rgba(48,71,92,1)"/><stop offset="0.46" stop-color="rgba(27,38,54,1)"/><stop offset="1" stop-color="rgba(13,22,36,1)"/></linearGradient>
<linearGradient id="metal" x2="12%" y2="100%"><stop offset="0" stop-color="rgba(162,153,151,1)"/><stop offset="0.46" stop-color="rgba(101,104,112,1)"/><stop offset="1" stop-color="rgba(168,177,192,1)"/></linearGradient>
<linearGradient id="page" x2="100%" y2="100%"><stop offset="0" stop-color="rgba(252,236,211,1)"/><stop offset="1" stop-color="rgba(185,159,136,1)"/></linearGradient>
<linearGradient id="shade" x1="0%" y1="0%" x2="40%" y2="100%"><stop offset="0" stop-color="rgba(15,19,32,.21)"/><stop offset="0.4" stop-color="rgba(15,19,32,0)"/><stop offset="1" stop-color="rgba(15,19,32,.23)"/></linearGradient>
<radialGradient id="shadow"><stop offset="0" stop-color="rgba(15,13,20,.68)"/><stop offset="1" stop-color="rgba(15,13,20,0)"/></radialGradient>
<radialGradient id="ceramic" cx="35%" cy="30%" r="73%"><stop offset="0" stop-color="rgba(252,236,212,1)"/><stop offset="0.72" stop-color="rgba(201,176,158,1)"/><stop offset="1" stop-color="rgba(128,97,92,1)"/></radialGradient>
<radialGradient id="coffee" cx="40%" cy="38%" r="65%"><stop offset="0" stop-color="rgba(186,109,66,1)"/><stop offset="0.67" stop-color="rgba(132,66,40,1)"/><stop offset="0.93" stop-color="rgba(111,54,33,1)"/><stop offset="1" stop-color="rgba(212,155,94,1)"/></radialGradient>`;

const desk = `
<path fill="url(#table)" d="M0 0h200v200H0Z"/>
<path fill="rgba(255,204,138,.13)" d="M4 0h71l100 200H93Z"/>
<path d="M0 50 200 37M0 113l200-11M0 177l200-8" fill="none" stroke="rgba(36,27,31,.37)" stroke-width="2"/>
<path d="M0 55 200 42M0 117l200-11M0 182l200-8" fill="none" stroke="rgba(217,173,144,.18)"/>`;

const codeLines = Array.from({ length: 12 }, (_, index) => {
  const strokes = ["143,216,219", "237,165,129", "174,168,227", "204,209,153"];
  const x = 46 + (index % 4) * 4;
  const y = 53 + index * 6.1;
  const length = 35 + ((index * 17) % 77);

  return `<path d="M${x} ${y}h${length}" stroke="rgba(${strokes[index % strokes.length]},.84)" stroke-width="1.5" stroke-dasharray="9 2 7 3 11 4 4 3"/>`;
}).join("");

const laptop = `
${desk}
<ellipse cx="106" cy="156" rx="100" ry="38" fill="url(#shadow)"/>
<g transform="rotate(-9 100 100)">
<path d="M14 134 22 34q1-7 9-7h142q7 0 8 8l9 99Z" fill="rgba(8,13,20,1)" stroke="rgba(136,150,166,.75)" stroke-width="2"/>
<path d="M21 129 28 37q0-4 5-4h138q4 0 4 4l8 92Z" fill="url(#display)"/>
<path d="M28 44h146m-138 1-2 83" fill="none" stroke="rgba(129,166,196,.34)" stroke-width="1.3"/>
<circle cx="32" cy="39" r="1.15" fill="rgba(247,147,133,1)"/><circle cx="37" cy="39" r="1.15" fill="rgba(234,182,118,1)"/><circle cx="42" cy="39" r="1.15" fill="rgba(157,201,153,1)"/>
${codeLines}
<path d="M124 34h49l8 72Z" fill="rgba(171,213,238,.10)"/>
<path d="M14 134h176l28 39q1 6-7 7H-4q-7-1-4-10Z" fill="url(#metal)" stroke="rgba(35,43,60,.72)" stroke-width="1.1"/>
<path d="M24 140h157l14 17H10Z" fill="rgba(21,26,33,.86)"/>
<path d="M22 144h161m-164 4h168m-171 4h175" fill="none" stroke="rgba(170,185,204,.69)" stroke-width="2.3" stroke-dasharray="7 2"/>
<path d="M80 160h46l4 11H74Z" fill="rgba(177,187,198,.72)" stroke="rgba(66,77,89,.59)" stroke-width="0.7"/>
<path d="M-4 175h215" stroke="rgba(222,228,235,.49)" fill="none" stroke-width="1.2"/>
</g>`;

const coast = `
<path d="M0 0h200v200H0Z" fill="url(#sky)"/>
<path d="M0 48q46-25 94-7t106 3v18q-49 4-111-7T0 68Z" fill="rgba(246,203,184,.33)"/>
<path d="m0 123 31-19 16-24 28-15 16 9 17 13 15-8 17-22 24 26 36 20v36H0Z" fill="url(#ridge)"/>
<path d="m42 89 33-24 18 10 10 11-16-4-10 4-6-7-8 13Z" fill="rgba(229,220,222,.89)"/>
<path d="m110 91 30-34 24 26 6 7-21-4-10-11-8 11Z" fill="rgba(227,216,217,.77)"/>
<path d="M0 118q48-3 91 9 34 9 109-2v75H0Z" fill="url(#water)"/>
<path d="M0 138q96-3 136 9m-52 12q59-4 116-5m-179 22q59-8 161-6m-39-32 45-3" fill="none" stroke="rgba(223,217,209,.25)" stroke-width="1.3"/>
<path d="M0 166q23 4 43 13 16 8 43 21H0Zm200-15q-26 10-48 35l-11 14h59Z" fill="rgba(36,53,50,1)"/>
<path d="m13 153 8 21H5Zm13 10 7 15H20Zm151-16 15 33h-26Zm13 11 10 27h-18Z" fill="rgba(25,48,46,1)"/>`;

const cup = `
${desk}
<path d="M-20 170 83 200h117v-64Z" fill="rgba(198,161,122,.26)"/>
<ellipse cx="104" cy="124" rx="84" ry="74" fill="url(#shadow)"/>
<circle cx="97" cy="103" r="77" fill="url(#ceramic)" stroke="rgba(228,202,181,.45)" stroke-width="1.8"/>
<circle cx="97" cy="103" r="61" fill="none" stroke="rgba(147,114,105,.34)" stroke-width="1.1"/>
<path d="M139 102q32-16 31 4t-31 14" stroke="rgba(234,214,194,1)" stroke-width="11" fill="none"/>
<circle cx="91" cy="96" r="52" fill="url(#ceramic)" stroke="rgba(117,89,83,.5)" stroke-width="2"/>
<circle cx="91" cy="96" r="46" fill="url(#coffee)" stroke="rgba(250,233,210,1)" stroke-width="3.5"/>
<path d="M101 132C95 116 64 107 67 88q4-13 14-2-3-14 8-18 10-1 12 16 2-13 10-9 17 12-3 36Z" fill="rgba(242,196,142,.91)"/>
<path d="M102 129q-18-23-22-32t2-12m24 33q14-17 11-29" fill="none" stroke="rgba(151,82,53,.65)" stroke-width="2" stroke-linecap="round"/>`;

const plans = `
${desk}
<ellipse cx="108" cy="125" rx="100" ry="91" fill="url(#shadow)"/>
<g transform="rotate(12 100 100)">
<path d="M32-4h141v213H32Z" fill="rgba(31,31,38,.6)"/>
<path d="M27-8h142v211H27Z" fill="url(#page)"/>
<path d="M32 3v189m6-180h126M38 29h126m-126 17h126m-126 17h126m-126 17h126m-126 17h126m-126 17h126m-126 17h126m-126 17h126" fill="none" stroke="rgba(127,153,173,.23)" stroke-width="0.8"/>
<path d="M45 19h63m-64 8h43M56 41h84v34H56Zm41 34v24H66v21m31-21h34v20m-81 0h40v36H50Zm57 0h40v36h-40ZM65 53h59M67 61h33m-43 70h24m35 0h22m-80 9h16m43 0h12" stroke="rgba(53,88,130,.87)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="m157 147 19-99 5 1-20 103-5 7Z" fill="rgba(29,47,66,1)" stroke="rgba(117,133,136,.88)" stroke-width="0.9"/>
</g>`;

const evening = `
<path d="M0 0h200v200H0Z" fill="url(#sky)"/>
<path d="M0 71q79-25 133 1 27 13 67 5v23q-50 7-100-11T0 106Z" fill="rgba(251,189,153,.32)"/>
<path d="M0 132V83h31V69h19v64h11V94h18v30h8V65h16V52h4v13h10v78h16v-25h13V87h32v12h22v101H0Z" fill="rgba(52,58,76,1)"/>
<path d="M0 155v45h200v-66q-36 10-79 14T0 155Z" fill="rgba(22,40,52,1)"/>
<path d="M11 98h15m12-12h11m45-6h16m-16 9h14m-42 17h9m20-7h16m43 4h20m-21 12h21m8-1h12m-112 6h20m43 8h19" stroke="rgba(241,196,130,.68)" stroke-width="3" stroke-dasharray="4 3"/>
<path d="M0 170q66 8 116-5t84-10" stroke="rgba(249,185,124,.48)" stroke-width="2.4" fill="none"/>`;

const scenes = [laptop, coast, cup, plans, evening].map(
  (scene) => `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">
    <defs>${gradients}</defs>
    ${scene}
    <path d="M0 0h200v200H0Z" fill="url(#shade)"/>
  </svg>`,
);

interface ILook {
  index?: number;
}

export function Look(props: ILook) {
  const { index = 0 } = props;

  return <SvgXml xml={scenes[index] ?? scenes[0] ?? null} width="100%" height="100%" />;
}
