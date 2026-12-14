import type { TMessage, TThreadItem } from "@repo/t3-client";

export type TProjection = Extract<TThreadItem, { kind: "snapshot" }>["projection"];

function upsert<T extends { id: string }>(items: T[], next: T) {
  const index = items.findIndex((item) => item.id === next.id);

  return index < 0 ? [...items, next] : items.map((item, i) => (i === index ? next : item));
}

function append(messages: TMessage[], item: Extract<TThreadItem, { kind: "text-delta" }>) {
  return messages.map((message) => {
    if (message.id !== item.messageId || item.offset > message.text.length) return message;

    const overlap = message.text.length - item.offset;

    if (overlap > item.chunk.length) return message;

    return { ...message, text: message.text + item.chunk.slice(overlap), streaming: !item.done };
  });
}

export function reduceThread(
  state: TProjection | undefined,
  item: TThreadItem,
): TProjection | undefined {
  if (item.kind === "snapshot") return item.projection;
  if (!state) return;

  switch (item.kind) {
    case "thread":
      return { ...state, thread: item.thread };
    case "message":
      return { ...state, messages: upsert(state.messages, item.message) };
    case "text-delta":
      return { ...state, messages: append(state.messages, item) };
    case "run":
      return { ...state, runs: upsert(state.runs, item.run) };
    case "runtime-request":
      return { ...state, runtimeRequests: upsert(state.runtimeRequests, item.request) };
    case "synchronized":
    case "ignored":
      return state;
    default:
      return item satisfies never;
  }
}
