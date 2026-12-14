import { expect, test } from "bun:test";

import { splitSpeakable } from "../index.ts";

const TICK = "\x60";
const FENCE = TICK.repeat(3);

test.each<
  [string, string[], Parameters<typeof splitSpeakable>[1], ReturnType<typeof splitSpeakable>]
>([
  [
    "stream boundaries",
    ["All ", "done. ", "Next"],
    {},
    { chunks: ["All done."], remainder: " Next" },
  ],
  [
    "decimal and abbreviation",
    ["Dr. Kim found 1.", "25 seconds. Next"],
    {},
    { chunks: ["Dr. Kim found 1.25 seconds."], remainder: " Next" },
  ],
  ["a period at the streaming edge", ["Version 2."], {}, { chunks: [], remainder: "Version 2." }],
  [
    "flush final phrase",
    ["That is everything"],
    { flush: true },
    { chunks: ["That is everything"], remainder: "" },
  ],
  [
    "hides unfinished code",
    ["Done. \n", FENCE, "ts\nlet x = 1;"],
    {},
    {
      chunks: ["Done."],
      remainder: " \n" + FENCE + "ts\nlet x = 1;",
    },
  ],
  [
    "skips fenced and inline code",
    ["Done.\n", FENCE, "ts\nsay('secret.');\n", FENCE, "\nChanged ", TICK, "foo", TICK, " safely."],
    { flush: true },
    {
      chunks: ["Done.", "Changed safely."],
      remainder: "",
    },
  ],
  [
    "code opt-in",
    ["Run ", TICK, "bun test", TICK, "."],
    { flush: true, readCodeAloud: true },
    {
      chunks: ["Run bun test."],
      remainder: "",
    },
  ],
  [
    "streams an emphasized sentence and skips a list number",
    ["1. **Done.** Next"],
    {},
    { chunks: ["Done."], remainder: " Next" },
  ],
  [
    "reads Markdown labels",
    ["**Updated** [the docs](https://example.org/a.b)!"],
    {},
    {
      chunks: ["Updated the docs!"],
      remainder: "",
    },
  ],
])("%s", (_name, deltas, options, expected) => {
  expect(splitSpeakable(deltas, options)).toEqual(expected);
});
