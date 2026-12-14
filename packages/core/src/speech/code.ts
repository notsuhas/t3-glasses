export const CODE_TOKEN =
  /^(?<fence>[ \t]{0,3}(?:\x60{3,}|~{3,})[^\n]*)(?:\n|$)|(?<inline>\x60+)/mu;

interface ICodeSpan {
  end: number;
  text: string;
}

function fenceEnd(source: string, bodyStart: number, opening: string): ICodeSpan | undefined {
  const marker = opening.trimStart().match(/^(?:\x60+|~+)/u)?.[0];

  if (!marker) return undefined;

  const close = new RegExp("^[ \\t]{0,3}" + marker[0] + "{" + marker.length + ",}[ \\t]*$", "mu");
  const body = source.slice(bodyStart);
  const closing = close.exec(body);

  if (!closing) return undefined;

  return { end: bodyStart + closing.index + closing[0].length, text: body.slice(0, closing.index) };
}

function inlineEnd(source: string, bodyStart: number, opening: string): ICodeSpan | undefined {
  const body = source.slice(bodyStart);
  const closing = [...body.matchAll(/\x60+/gu)].find((match) => match[0] === opening);

  if (!closing) return undefined;

  return { end: bodyStart + closing.index + closing[0].length, text: body.slice(0, closing.index) };
}

export function findCodeSpan(
  source: string,
  token: string,
  end: number,
  fenced: boolean,
): ICodeSpan | undefined {
  return fenced ? fenceEnd(source, end, token) : inlineEnd(source, end, token);
}
