import { SvgXml } from "react-native-svg";

interface IShades {
  width: number;
}

const lens =
  "M38 47C42 37 57 35 92 37C127 39 146 44 148 53C152 64 141 90 129 103C115 117 88 121 65 112C49 106 42 91 38 73C35 61 35 53 38 47Z";

const front = `
<path d="M17 42C47 24 114 24 151 40C161 44 168 47 177 46L177 71C167 68 161 73 155 88C143 117 120 131 85 129C52 127 35 114 26 94C21 82 19 74 11 71L11 53C11 48 13 44 17 42Z" fill="url(#acetate)" stroke="url(#edge)" stroke-width="1.5"/>
<path d="${lens}" fill="url(#smoke)" stroke="rgba(7,10,13,1)" stroke-width="5"/>
<path d="${lens}" fill="url(#reflection)" stroke="url(#edge)" stroke-width="0.9"/>
<path d="M25 44C48 34 93 30 132 39Q149 42 155 47" fill="none" stroke="rgba(226,235,248,.52)" stroke-width="1.3" stroke-linecap="round"/>
<path d="M35 88Q45 118 74 120Q115 129 139 100" fill="none" stroke="rgba(192,199,221,.19)" stroke-width="1.1" stroke-linecap="round"/>
<path d="M43 49C51 42 82 40 107 44L58 101C50 93 42 73 42 57Z" fill="url(#window)"/>
<path d="M14 65v-7m4 5v-7" fill="none" stroke="rgba(190,196,215,.28)" stroke-width="0.75" stroke-linecap="round"/>`;

const camera = `
<circle cx="25" cy="53" r="7.9" fill="rgba(7,10,14,1)" stroke="rgba(145,155,174,.76)" stroke-width="1.1"/>
<circle cx="25" cy="53" r="4.8" fill="url(#optic)" stroke="rgba(38,58,77,1)" stroke-width="0.8"/>
<circle cx="24" cy="51" r="1.2" fill="rgba(193,227,249,.86)"/>
<circle cx="26.5" cy="55" r="1.1" fill="rgba(84,113,174,.72)"/>`;

const temple = `
<path d="M18 44 111 12Q122 8 136 13l126 71q13 8 26 9l20 5q6 2 4 7l-3 7q-3 4-9 4l-30-5q-13-2-23-11L127 36q-8-5-14-3L25 62Z" fill="url(#temple)" stroke="rgba(143,154,177,.29)" stroke-width="1.2"/>
<path d="m33 43 82-26q9-3 16 1l128 70" fill="none" stroke="rgba(197,208,219,.46)" stroke-width="1.15" stroke-linecap="round"/>`;

const xml = `<svg viewBox="0 0 356 150">
<defs>
<linearGradient id="acetate" x1="15%" y1="0%" x2="58%" y2="100%">
<stop offset="0" stop-color="rgba(99,112,128,1)"/>
<stop offset="0.21" stop-color="rgba(33,39,48,1)"/>
<stop offset="0.49" stop-color="rgba(11,14,19,1)"/>
<stop offset="0.82" stop-color="rgba(37,43,52,1)"/>
<stop offset="1" stop-color="rgba(12,17,23,1)"/>
</linearGradient>
<linearGradient id="edge" x2="15%" y2="100%">
<stop offset="0" stop-color="rgba(187,202,222,.75)"/>
<stop offset="0.43" stop-color="rgba(30,37,46,.72)"/>
<stop offset="0.82" stop-color="rgba(100,113,135,.39)"/>
<stop offset="1" stop-color="rgba(163,175,199,.35)"/>
</linearGradient>
<linearGradient id="smoke" x1="25%" y1="0%" x2="90%" y2="100%">
<stop offset="0" stop-color="rgba(48,67,78,1)"/>
<stop offset="0.39" stop-color="rgba(24,37,45,1)"/>
<stop offset="0.73" stop-color="rgba(38,62,59,1)"/>
<stop offset="1" stop-color="rgba(91,106,78,1)"/>
</linearGradient>
<linearGradient id="reflection" x1="0%" y1="23%" x2="80%" y2="91%">
<stop offset="0" stop-color="rgba(168,210,231,.43)"/>
<stop offset="0.37" stop-color="rgba(125,163,193,.13)"/>
<stop offset="0.7" stop-color="rgba(107,129,137,0)"/>
<stop offset="1" stop-color="rgba(161,189,166,.26)"/>
</linearGradient>
<linearGradient id="window" x2="90%" y2="100%">
<stop offset="0" stop-color="rgba(220,244,255,.21)"/>
<stop offset="1" stop-color="rgba(189,228,251,0)"/>
</linearGradient>
<linearGradient id="temple" x2="31%" y2="100%">
<stop offset="0" stop-color="rgba(87,96,112,1)"/>
<stop offset="0.38" stop-color="rgba(39,46,56,1)"/>
<stop offset="1" stop-color="rgba(11,15,22,1)"/>
</linearGradient>
<radialGradient id="contact"><stop offset="0" stop-color="rgba(1,4,11,.76)"/><stop offset="1" stop-color="rgba(1,4,11,0)"/></radialGradient>
<radialGradient id="optic"><stop offset="0" stop-color="rgba(76,107,156,1)"/><stop offset="1" stop-color="rgba(9,18,30,1)"/></radialGradient>
</defs>
<ellipse cx="178" cy="137" rx="171" ry="12" fill="url(#contact)"/>
<g transform="translate(356 3) scale(-1 1)">${temple}</g>${temple}
${front}<g transform="translate(356 0) scale(-1 1)">${front}</g>
<path d="M146 40C171 49 182 49 210 40L205 74C190 61 166 61 151 74Z" fill="url(#acetate)"/>
<path d="M149 43Q178 56 207 43" stroke="rgba(151,168,194,.55)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
${camera}
<circle cx="331" cy="53" r="6.7" fill="rgba(10,17,22,1)" stroke="rgba(130,145,159,.73)"/>
<circle cx="331" cy="53" r="2.6" fill="rgba(215,229,224,.79)"/>
</svg>`;

export function Shades(props: IShades) {
  const { width } = props;

  return (
    <SvgXml xml={xml} width={width} height={(width * 150) / 356} style={{ alignSelf: "center" }} />
  );
}
