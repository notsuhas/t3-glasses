import { readFileSync } from "node:fs";

import { checkCommitMessage } from "./check.ts";

const path = process.argv[2];

if (!path) throw new Error("Usage: bun tools/commit-msg/main.ts <message-file>");

const result = checkCommitMessage(readFileSync(path, "utf8"));

if (!result.ok) {
  console.error(`Commit message rejected: ${result.reason}`);

  process.exit(1);
}
