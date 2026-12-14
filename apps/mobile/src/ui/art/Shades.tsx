import { SvgXml } from "react-native-svg";

interface IShades {
  width: number;
}

const half = `
<path d="M15 25C39 14 116 15 145 26Q157 31 170 30v19q-13 0-16 16-13 54-56 54-53 3-63-21L18 49Q9 45 15 25" fill="url(#frame)"/>
<path d="M37 34C48 23 128 25 141 37Q151 44 145 65C139 92 121 109 96 109Q53 110 45 94C36 79 28 46 37 34Z" fill="url(#lens)" stroke="rgba(6,9,10,1)" stroke-width="4"/>
<path d="M38 38C45 26 126 26 140 39L73 93Z" fill="rgba(220,243,255,.1)"/>
<path d="M17 27Q76 9 145 28" fill="none" stroke="rgba(246,250,255,.46)" stroke-width="2"/>
<circle cx="25" cy="33" r="6.1" fill="rgba(8,9,10,1)" stroke="rgba(123,128,132,1)"/>
<circle cx="25" cy="33" r="3" fill="rgba(30,51,75,1)"/>
<circle cx="24" cy="32" r="1.2" fill="rgba(220,234,255,.75)"/>`;

const arm =
  '<path d="M19 33 102 9q7-2 12-1l158 86q7 6-1 9l-48-4-9-10-109-66L24 53Z" fill="rgba(22,24,26,1)"/>';

function pair(shape: string) {
  return shape + '<g transform="translate(340 0) scale(-1 1)">' + shape + "</g>";
}

const xml = `<svg viewBox="0 0 340 142">
<defs>
<linearGradient id="frame" x2="100%" y2="100%">
<stop offset="0" stop-color="rgba(88,91,94,1)"/>
<stop offset="0.25" stop-color="rgba(19,21,22,1)"/>
<stop offset="0.5" stop-color="rgba(38,40,41,1)"/>
<stop offset="0.75" stop-color="rgba(6,7,7,1)"/>
<stop offset="1" stop-color="rgba(55,56,56,1)"/>
</linearGradient>
<linearGradient id="lens" x2="20%" y2="100%">
<stop offset="0" stop-color="rgba(19,28,33,1)"/>
<stop offset="0.5" stop-color="rgba(54,68,67,1)"/>
<stop offset="1" stop-color="rgba(72,82,71,1)"/>
</linearGradient>
</defs>
<ellipse cx="170" cy="127" rx="134" ry="6" fill="rgba(0,0,0,.16)"/>
${pair(arm)}${pair(half)}
<path d="M151 28q19 6 38 0l-4 27q-15-15-30 0Z" fill="url(#frame)"/>
</svg>`;

export function Shades(props: IShades) {
  const { width } = props;

  return (
    <SvgXml xml={xml} width={width} height={(width * 142) / 340} style={{ alignSelf: "center" }} />
  );
}
