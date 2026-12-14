import { z } from "zod";

export const preferences = z.record(z.string(), z.union([z.boolean(), z.string(), z.number()]));

export type TPreferences = z.infer<typeof preferences>;

export interface IProfile {
  name: string;
  values: TPreferences;
}
