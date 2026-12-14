import { SvgXml } from "react-native-svg";

const mountains = `
<path fill="rgba(73,93,119,1)" d="M0 120 75 52l43 60 29-34 53 34v88H0Z"/>
<path d="m32 92 43-40 30 42-33-20-5 13-5-8Z" fill="rgba(253,243,234,1)"/>
<path d="M0 111 65 156 200 99v101H0" fill="rgba(37,62,64,1)"/>
<path d="M0 187 200 142v58H0" fill="rgba(128,165,124,1)"/>`;

const coffee = `
<circle cx="90" cy="105" r="83" fill="rgba(240,230,218,1)"/>
<circle cx="83" cy="98" r="62" fill="rgba(117,61,28,1)" stroke="rgba(253,249,242,1)" stroke-width="9"/>
<path d="M83 134Q1 52 82 76T83 134" fill="rgba(251,212,165,1)"/>
<path d="M141 103l27 9" stroke="rgba(253,249,242,1)" stroke-width="21" stroke-linecap="round"/>`;

const diagram = `
<g transform="rotate(13 100 100)">
<rect x="25" y="11" width="156" height="222" fill="rgba(254,248,227,1)"/>
<path d="M52 39h88v44H52ZM97 83v26H65v18m32-18h40v18m-92 0h41v41H45Zm69 0h41v41h-41ZM66 55h50m-50 9h38" stroke="rgba(37,71,125,1)" stroke-width="3" fill="none"/>
</g>`;

const strokes = ["165,221,229", "241,158,115", "186,162,234", "181,210,154"];

const lines = Array.from(
  { length: 13 },
  (_, j) =>
    `<path d="M${31 + (j % 3) * 6} ${42 + j * 7}h${25 + ((j * 13) % 95)}" stroke="rgba(${strokes[j % 4]},1)" stroke-width="2.2" stroke-dasharray="14 3 11 2 9 3"/>`,
).join("");

const laptop = `<g transform="rotate(-6 100 100)">
<rect x="15" y="21" width="170" height="121" rx="6" fill="rgba(23,28,38,1)" stroke="rgba(6,7,9,1)" stroke-width="6"/>
<path d="M14 145h172l28 45H-14Z" fill="rgba(160,162,167,1)"/>
<path d="M17 149h165l13 23H5Z" fill="rgba(38,39,42,1)"/>
${lines}
<path stroke="rgba(230,238,248,.6)" stroke-width="2" d="M24 31h68"/>
<path d="M135 25h46v100Z" fill="rgba(255,255,255,.06)"/></g>`;

const scenes = [laptop, mountains, coffee, diagram, mountains + laptop];

interface ILook {
  index?: number;
}

export function Look(props: ILook) {
  const { index = 0 } = props;
  const sky = index === 1 || index === 4;

  const xml = `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="scene" x2="30%" y2="100%">
 <stop offset="0" stop-color="${sky ? "rgba(64,141,206,1)" : "rgba(217,225,229,1)"}"/>
 <stop offset="0.5" stop-color="${sky ? "rgba(206,228,238,1)" : "rgba(242,206,159,1)"}"/>
 <stop offset="1" stop-color="rgba(168,108,70,1)"/>
 </linearGradient></defs>
 <path fill="url(#scene)" d="M0 0h200v200H0Z"/>
 ${scenes[index]}
 </svg>`;

  return <SvgXml xml={xml} width="100%" height="100%" />;
}
