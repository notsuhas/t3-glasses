import type { TRuntimeMode } from "@repo/t3-client";

export interface ISelection {
  provider: string;
  model: string;
  effort: string;
}

export interface IProvider {
  name: string;
  models: [string, string, string][];
  label?: string;
  modes: TRuntimeMode[];
}
