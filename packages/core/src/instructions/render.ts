import { replaceInstructionVariables, type TInstructionVariable } from "./template.ts";

export type TInstructionVariables = Partial<Record<TInstructionVariable, string>>;

export function renderInstructions(template: string, vars: TInstructionVariables): string {
  return replaceInstructionVariables(template, (name) => vars[name] ?? "");
}
