import { useMemo } from "react";

import { useThreads } from "../../state/threads.ts";
import type { IThread } from "../thread/model.ts";
import { Cards } from "./Cards.tsx";

function selectActivity(threads: IThread[]) {
  const running: IThread[] = [];
  const recent: IThread[] = [];

  for (const item of threads) {
    if (item.status === "running") {
      if (running.length < 2) running.push(item);
    } else if (recent.length < 3) recent.push(item);

    if (running.length === 2 && recent.length === 3) break;
  }

  return { running, recent };
}

export function Activity() {
  const threads = useThreads();
  const cards = useMemo(() => selectActivity(threads), [threads]);

  return <Cards {...cards} />;
}
