import Animated from "react-native-reanimated";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Path,
  Rect,
  Filter,
  FeGaussianBlur,
} from "react-native-svg";

import { motion } from "../motion/tokens.ts";

interface IOrb {
  size: number;
  wave?: boolean;
  thinking?: boolean;
}

const shapes: [string, string] = [
  "M99 14C148 10 190 57 185 106S146 186 98 186 9 149 14 98 49 18 99 14Z",
  "M100 14C163 10 191 72 183 116S142 190 91 183 10 152 16 89 56 16 100 14Z",
];

const rings = [
  { width: 22, blur: 12, opacity: 0.4, angle: 0 },
  { width: 19, blur: 5, opacity: 0.73, angle: 20 },
  { width: 14, blur: 1.6, opacity: 0.96, angle: 0 },
  { width: 9, blur: 1.6, opacity: 0.47, angle: 42 },
];

const breathe = {
  from: { opacity: 1 },
  "50%": { opacity: 0.58 },
  to: { opacity: 1 },
};

export function Orb(props: IOrb) {
  const { size, wave, thinking } = props;

  return (
    <Animated.View
      style={{
        alignSelf: "center",
        animationName: thinking ? breathe : "none",
        animationDuration: motion.BREATH,
        animationTimingFunction: "ease-in-out",
        animationIterationCount: "infinite",
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Defs>
          <LinearGradient id="light" x1="5%" y1="82%" x2="97%" y2="11%">
            <Stop offset="0" stopColor="rgba(41,235,220,1)" />

            <Stop offset="0.33" stopColor="rgba(43,171,255,1)" />

            <Stop offset="0.67" stopColor="rgba(44,99,255,1)" />

            <Stop offset="1" stopColor="rgba(151,95,255,1)" />
          </LinearGradient>

          {rings.map((ring) => (
            <Filter
              key={ring.width}
              id={"soft" + ring.width}
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
            >
              <FeGaussianBlur stdDeviation={ring.blur} />
            </Filter>
          ))}
        </Defs>

        {rings.map((ring) => (
          <Path
            key={ring.width}
            d={wave ? shapes[1] : shapes[0]}
            transform={"rotate(" + ring.angle + " 100 100)"}
            fill="none"
            stroke="url(#light)"
            strokeWidth={ring.width}
            opacity={ring.opacity}
            filter={"url(#soft" + ring.width + ")"}
          />
        ))}

        <Path
          d="M21 97Q27 33 91 21M178 86Q184 147 127 173"
          stroke="rgba(255,255,255,.83)"
          strokeWidth={6}
          fill="none"
          filter="url(#soft19)"
        />

        <Path
          d="M14 104C10 172 106 208 155 163M59 27Q120 -9 169 53"
          stroke="rgba(255,255,255,.66)"
          strokeWidth={2.4}
          fill="none"
          filter="url(#soft14)"
        />

        {wave &&
          [14, 31, 52, 37, 61, 45, 23, 12].map((h, i) => (
            <Rect
              key={h}
              x={55 + i * 12}
              y={100 - h / 2}
              width={6}
              height={h}
              rx={3}
              fill="url(#light)"
            />
          ))}
      </Svg>
    </Animated.View>
  );
}
