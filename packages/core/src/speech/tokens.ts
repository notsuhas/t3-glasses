import { CODE_TOKEN, findCodeSpan } from "./code.ts";

type TSpeechToken = {
  start: number;
  end: number;
  text: string;
} & { kind: "code" | "incomplete-code" | "markup" | "boundary" };

const BOUNDARY = /(?<sentence>[.!?]+["'”’)\]*_~]*)(?=\s|$)|(?<paragraph>\n[ \t]*\n)/u;
const LINK = /!?\[(?<label>[^\]\n]*)\]\([^\s\n)]*(?:\([^)\n]*\)[^\s\n)]*)?\)/u;
const LIST_MARKER = /(?<list>^[ \t]{0,3}\d+[.)][ \t]+)/mu;

const TOKENS = new RegExp(
  [CODE_TOKEN.source, "(?<link>" + LINK.source + ")", LIST_MARKER.source, BOUNDARY.source].join(
    "|",
  ),
  "gmu",
);

function codeToken(
  source: string,
  match: RegExpExecArray,
  end: number,
  flush: boolean,
): TSpeechToken {
  const start = match.index;
  const code = findCodeSpan(source, match[0], end, match.groups?.fence !== undefined);

  if (!code || (!flush && code.end === source.length)) {
    return { kind: "incomplete-code", start, end: source.length, text: source.slice(end) };
  }

  return { kind: "code", start, ...code };
}

export function* speechTokens(source: string, flush: boolean): Iterable<TSpeechToken> {
  const tokens = new RegExp(TOKENS);

  for (let match = tokens.exec(source); match !== null; match = tokens.exec(source)) {
    const [text] = match;
    const start = match.index;
    const end = tokens.lastIndex;
    const { fence, inline, link, label, list } = match.groups ?? {};

    if (fence !== undefined || inline !== undefined) {
      const code = codeToken(source, match, end, flush);

      yield code;

      if (code.kind === "incomplete-code") return;

      tokens.lastIndex = code.end;

      continue;
    }

    if (link !== undefined || list !== undefined) {
      yield { kind: "markup", start, end, text: link?.startsWith("!") ? "" : (label ?? "") };

      continue;
    }

    yield { kind: "boundary", start, end, text };
  }
}
