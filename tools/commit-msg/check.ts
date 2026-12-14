const TYPES = [
  "build",
  "chore",
  "ci",
  "docs",
  "feat",
  "fix",
  "perf",
  "refactor",
  "revert",
  "style",
  "test",
];

const HEADER = /^(?<type>[a-z]+)(?:\((?<scope>[a-z0-9-]+)\))?(?<breaking>!)?: (?<subject>\S.*)$/;

const PASS_THROUGH = /^(Merge |Revert "|fixup! |squash! |amend! )/;

const MAX_HEADER = 100;

export type TCommitCheck = { ok: true } | { ok: false; reason: string };

function meaningfulLines(message: string): string[] {
  return message.split("\n").filter((line) => !line.startsWith("#"));
}

export function checkCommitMessage(message: string): TCommitCheck {
  const lines = meaningfulLines(message);
  const header = lines[0]?.trim() ?? "";

  if (PASS_THROUGH.test(header)) return { ok: true };

  const match = HEADER.exec(header);

  if (!match?.groups) return { ok: false, reason: "Use `<type>[(scope)][!]: <description>`." };

  const { type = "", breaking } = match.groups;

  if (!TYPES.includes(type))
    return { ok: false, reason: `Unknown type "${type}". Use one of: ${TYPES.join(", ")}.` };

  if (header.length > MAX_HEADER)
    return { ok: false, reason: `Keep the header under ${MAX_HEADER} characters.` };

  if (lines[1]?.trim()) return { ok: false, reason: "Leave a blank line after the header." };

  const hasFooter = lines.some((line) => line.startsWith("BREAKING CHANGE: "));

  if (breaking && !hasFooter)
    return { ok: false, reason: "A `!` commit needs a `BREAKING CHANGE:` footer." };

  return { ok: true };
}
