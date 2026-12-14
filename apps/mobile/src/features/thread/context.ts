import { createContext, useContext } from "react";

import type { IThread } from "./model.ts";

export const ThreadContext = createContext<IThread | undefined>(undefined);

export function useCurrentThread() {
  const thread = useContext(ThreadContext);

  if (!thread) throw new Error("Thread rows render inside ThreadContext");

  return thread;
}
