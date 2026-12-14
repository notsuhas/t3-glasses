import { createContext, useContext, useEffect, useState } from "react";
import { withTiming, type EntryExitAnimationFunction } from "react-native-reanimated";

import { motion } from "../../../ui/motion/tokens.ts";
import { useReduced } from "../../../ui/motion/use-reduced.ts";

const timing = { duration: motion.ENTER, easing: motion.EASE_OUT };

// Keys already on screen, so recycled or re-mounted rows don't animate in twice.
export const SeenContext = createContext<Set<string>>(new Set());

function rise(distance: number): EntryExitAnimationFunction {
  return () => {
    "worklet";

    return {
      initialValues: { opacity: 0, transform: [{ translateY: distance }] },
      animations: {
        opacity: withTiming(1, timing),
        transform: [{ translateY: withTiming(0, timing) }],
      },
    };
  };
}

const lifted = rise(12);
const faded = rise(0);

export function useEntering(key: string) {
  const seen = useContext(SeenContext);
  const reduced = useReduced();
  const [fresh] = useState(() => !seen.has(key));

  useEffect(() => {
    seen.add(key);
  }, [seen, key]);

  if (!fresh) return {};

  return { entering: reduced ? faded : lifted };
}
