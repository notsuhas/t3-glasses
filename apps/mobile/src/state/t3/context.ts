import { createContext, useContext } from "react";

import type { IT3Client, TServerConfig, TConnectionState } from "@repo/t3-client";

import { empty, type IShell } from "../streams/shell.ts";

interface IContext {
  scope: string;
  api?: IT3Client | undefined;
  config?: TServerConfig | undefined;
  status: TConnectionState["kind"];
  shell: IShell;
  refresh: () => void;
}

export const Context = createContext<IContext>({
  status: "idle",
  scope: "",
  shell: empty,
  refresh: () => {},
});

export function useT3() {
  return useContext(Context);
}
