import { expect, test } from "bun:test";

import { renderInstructions, type TInstructionVariables } from "../index.ts";

test.each<[string, TInstructionVariables, string]>([
  [
    "{{assistant_name}} via {{ device }}",
    { assistant_name: "Jarvis", device: "phone" },
    "Jarvis via phone",
  ],
  ["{{location}}", {}, ""],
  ["{{user_name}} / {{project}}", { user_name: "{{project}}", project: "A" }, "{{project}} / A"],
  ["literal {text}", {}, "literal {text}"],
])("renders %s", (template, vars, expected) => {
  expect(renderInstructions(template, vars)).toBe(expected);
});
