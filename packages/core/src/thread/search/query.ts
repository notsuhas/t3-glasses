import { stripAddress } from "../../speech/address.ts";

export interface IThreadQuery {
  query: string;
  retryQuery?: string;
}

const THREAD_REQUEST =
  /^(?:find|search for|open|go back to|show me)\s+(?:(?:the |a |my )?(?:threads?|chats?|conversations?)\b\s*|(?:the |a |my )(?=.*\b(?:thread|chat|conversation)(?:\s*,?\s+please)?\s*[.!?]*$))/iu;

const TOPIC =
  /^(?:(?:where\s+)?(?:we|i)\s+(?:was |were )?(?:talked|talking|asked|asking|worked|working)\s+(?:about|on)\s+|(?:about|on|for)\s+)/iu;

const TRAILING_FILLER = /(?:\s*,?\s+please)?\s*[.!?]+$/u;
const TRAILING_THREAD = /\s+(?:thread|chat|conversation)$/iu;

export function deriveThreadQuery(transcript: string, assistantName: string): IThreadQuery {
  const request = stripAddress(transcript, assistantName);
  const topic = request.replace(THREAD_REQUEST, "").replace(TOPIC, "");
  const trailing = topic.replace(TRAILING_FILLER, "").replace(/,?\s+please$/iu, "");
  const cleaned = (topic !== request ? trailing.replace(TRAILING_THREAD, "") : trailing).trim();
  const terms = [...new Set(cleaned.toLowerCase().split(/\s+/u).filter(Boolean))];
  const query = terms.join(" ");

  if (terms.length < 2) return { query };

  const longest = new Set(
    [...terms].sort((a, b) => b.length - a.length).slice(0, Math.ceil(terms.length / 2)),
  );

  const retryQuery = terms.filter((term) => longest.has(term)).join(" ");

  return { query, retryQuery };
}
