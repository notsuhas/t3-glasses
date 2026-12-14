export const INSTRUCTION_VARIABLES = [
  "assistant_name",
  "user_name",
  "device",
  "input_mode",
  "output_mode",
  "local_time",
  "timezone",
  "location",
  "project",
  "runtime_mode",
  "glasses_battery",
] as const;

export const DEFAULT_INSTRUCTIONS =
  "You are {{assistant_name}}, talking to {{user_name}} through {{device}} by voice. " +
  "Start your final message with one or two plain sentences that can be read aloud as a summary. " +
  "Keep spoken parts short, no markdown in them. Time: {{local_time}} {{timezone}}. " +
  "Project: {{project}}. Permissions: {{runtime_mode}}.";

export type TInstructionVariable = (typeof INSTRUCTION_VARIABLES)[number];

const VARIABLES = new Set<string>(INSTRUCTION_VARIABLES);
const PLACEHOLDER = /\{\{([^{}]*)\}\}/gu;

function isInstructionVariable(name: string): name is TInstructionVariable {
  return VARIABLES.has(name);
}

export function hasValidInstructionVariables(template: string): boolean {
  const literal = template.replaceAll(PLACEHOLDER, "");

  if (literal.includes("{{") || literal.includes("}}")) return false;

  return Array.from(template.matchAll(PLACEHOLDER)).every(([, name]) =>
    isInstructionVariable(name?.trim() ?? ""),
  );
}

export function replaceInstructionVariables(
  template: string,
  replace: (name: TInstructionVariable) => string,
): string {
  return template.replaceAll(PLACEHOLDER, (placeholder: string, name: string) => {
    const key = name.trim();

    return isInstructionVariable(key) ? replace(key) : placeholder;
  });
}
