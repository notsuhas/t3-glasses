type TTurnStage = "idle" | "listening" | "transcribing" | "looking" | "acknowledging" | "speaking";

interface IAnswering {
  kind: "answering";
  deadlineMs?: number;
}

export type TTurnState = { kind: TTurnStage } | IAnswering;

export type TTurnEvent =
  | { kind: "start" | "utterance-ended" | "look-finished" | "speech-started" | "speech-finished" }
  | { kind: "stop" | "reset" }
  | { kind: "transcribed"; text: string; takeFrame: boolean }
  | { kind: "dispatched"; atMs: number; quickAnswerSeconds: number | null }
  | { kind: "quick-answer-window-elapsed"; atMs: number }
  | { kind: "answer-ready"; atMs: number };

const MILLISECONDS_PER_SECOND = 1_000;

function afterTranscribing(state: TTurnState, event: TTurnEvent): TTurnState {
  if (event.kind !== "transcribed") return state;
  if (!event.text.trim()) return { kind: "idle" };

  return { kind: event.takeFrame ? "looking" : "answering" };
}

function afterAnswering(state: IAnswering, event: TTurnEvent): TTurnState {
  const { deadlineMs } = state;

  if (
    event.kind === "dispatched" &&
    deadlineMs === undefined &&
    event.quickAnswerSeconds !== null
  ) {
    return {
      kind: "answering",
      deadlineMs: event.atMs + event.quickAnswerSeconds * MILLISECONDS_PER_SECOND,
    };
  }

  if (event.kind !== "answer-ready" && event.kind !== "quick-answer-window-elapsed") return state;
  if (deadlineMs !== undefined && event.atMs >= deadlineMs) return { kind: "acknowledging" };

  return event.kind === "answer-ready" ? { kind: "speaking" } : state;
}

function afterPlayback(state: TTurnState, event: TTurnEvent): TTurnState {
  if (event.kind === "stop" || event.kind === "speech-finished") return { kind: "idle" };

  return event.kind === "speech-started" ? { kind: "speaking" } : state;
}

export function deriveTurnState(state: TTurnState, event: TTurnEvent): TTurnState {
  if (event.kind === "reset") return { kind: "idle" };

  switch (state.kind) {
    case "idle":
      return event.kind === "start" ? { kind: "listening" } : state;
    case "listening":
      return event.kind === "utterance-ended" ? { kind: "transcribing" } : state;
    case "transcribing":
      return afterTranscribing(state, event);
    case "looking":
      return event.kind === "look-finished" ? { kind: "answering" } : state;
    case "answering":
      return afterAnswering(state, event);
    case "acknowledging":
    case "speaking":
      return afterPlayback(state, event);
    default: {
      const exhaustive: never = state;

      return exhaustive;
    }
  }
}
