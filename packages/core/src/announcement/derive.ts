import type { TRunEvent } from "../run/state.ts";
import type { TSettings } from "../settings/index.ts";
import { splitSpeakable } from "../speech/split.ts";

interface IAnnouncementSettings {
  assistant: Pick<TSettings["assistant"], "announceWhenDone" | "announcementDetail">;
  speech: Pick<TSettings["speech"], "readCodeAloud">;
  notifications: Pick<TSettings["notifications"], "runFinished" | "needsApproval">;
}

interface IAnnouncementState {
  glassesOn: boolean;
  audioAvailable: boolean;
  answeredInTurn?: boolean;
}

type TAnnouncementMessage =
  | { id: "summary"; text: string }
  | { id: "run-finished" | "run-failed" }
  | { id: "needs-approval"; prompt?: string };

type TAnnouncement =
  | { kind: "none" }
  | { kind: "queue" | "notification"; message: TAnnouncementMessage };

const SUMMARY_SENTENCES = 2;

function completionMessage(
  event: Extract<TRunEvent, { kind: "finished" | "failed" }>,
  settings: IAnnouncementSettings,
  canSpeak: boolean,
): TAnnouncementMessage {
  const full = settings.assistant.announcementDetail === "full";
  const text = (full ? event.reply || event.summary : event.summary || event.reply) ?? "";

  const { chunks } = splitSpeakable([text], {
    flush: true,
    readCodeAloud: !canSpeak || settings.speech.readCodeAloud,
  });

  const spoken = (full ? chunks : chunks.slice(0, SUMMARY_SENTENCES)).join(" ");

  if (spoken) return { id: "summary", text: spoken };

  return { id: event.kind === "finished" ? "run-finished" : "run-failed" };
}

export function deriveAnnouncement(
  event: TRunEvent,
  settings: IAnnouncementSettings,
  state: IAnnouncementState,
): TAnnouncement {
  const { assistant, notifications } = settings;
  const canSpeak = state.glassesOn && state.audioAvailable;
  const kind = canSpeak ? "queue" : "notification";

  if (event.kind === "needs-you") {
    if (!canSpeak && !notifications.needsApproval) return { kind: "none" };

    const { chunks } = splitSpeakable([event.prompt], {
      flush: true,
      readCodeAloud: !canSpeak || settings.speech.readCodeAloud,
    });

    const prompt = chunks.join(" ");

    return { kind, message: prompt ? { id: "needs-approval", prompt } : { id: "needs-approval" } };
  }

  if (event.kind !== "finished" && event.kind !== "failed") return { kind: "none" };

  if (
    state.answeredInTurn ||
    !assistant.announceWhenDone ||
    assistant.announcementDetail === "none"
  ) {
    return { kind: "none" };
  }

  if (!canSpeak && !notifications.runFinished) return { kind: "none" };

  return { kind, message: completionMessage(event, settings, canSpeak) };
}
