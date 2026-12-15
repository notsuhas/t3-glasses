import { useEffect, useEffectEvent } from "react";

import { AppError } from "@repo/core/errors";
import { renderInstructions } from "@repo/core/instructions";
import { deriveSpeechEngines } from "@repo/core/settings";
import type { IRealtimeTools } from "@repo/core/slots";
import { deriveTurnRoute, type TTurnRoute } from "@repo/core/turn";

import { useTemplate } from "../../features/settings/assistant/template.ts";
import type { TTranslate } from "../../i18n/keys.ts";
import { t } from "../../i18n/setup.ts";
import { schedule } from "../../platform/clock.ts";
import { useDevice } from "../native/device.ts";
import { capture } from "../native/photo.ts";
import { useSettings } from "../preferences.ts";
import { useDispatch } from "../t3/dispatch.ts";
import { answer } from "./direct.ts";
import { converse } from "./realtime.ts";
import { hush, listen, reply } from "./speech.ts";

type TOutcome = "sent" | "answered" | "silent" | "offline" | "setup" | "failed";

type TSend = (prompt: string, look: boolean) => Promise<string | undefined>;

const LISTEN_MS = 12_000;
const PAUSE_MS = 1_600;
const FINAL_MS = 3_000;

const replies: Record<Exclude<TOutcome, "answered">, Parameters<TTranslate>[0]> = {
  sent: "glasses.onIt",
  silent: "glasses.didntCatchThat",
  offline: "glasses.cantReachT3",
  setup: "glasses.checkSettings",
  failed: "glasses.couldntSend",
};

let start: ((look: boolean) => void) | undefined;

let active = false;

// Ends on the first final transcript, or once the speaker pauses.
async function hear() {
  const { settings } = useSettings.getState();
  const mic = new AbortController();
  const controller = new AbortController();

  let heard = "";
  let stopPause = () => {};
  let stopFinal: (() => void) | undefined;

  // An engine that heard nothing yet gets a moment to send its final transcript.
  function finish() {
    mic.abort();

    if (heard) controller.abort();
    else stopFinal ??= schedule(() => controller.abort(), FINAL_MS);
  }

  const stopTimeout = schedule(finish, LISTEN_MS);

  try {
    await listen(
      deriveSpeechEngines(settings).stt,
      settings.speech.language,
      mic.signal,
      controller.signal,
      (transcript) => {
        heard = transcript.text.trim();
        stopPause();

        if (transcript.kind === "final" && heard) controller.abort();
        else stopPause = schedule(finish, PAUSE_MS);
      },
    );
  } catch (error) {
    if (!controller.signal.aborted) throw error;
  } finally {
    mic.abort();
    stopTimeout();
    stopPause();
    stopFinal?.();
  }

  return heard;
}

function realtimeTools(send: TSend): IRealtimeTools {
  return {
    look: capture,
    askT3: async (text) => {
      const threadId = await send(text, false);

      if (!threadId) throw new AppError("t3_rejected", "Not sent");

      return { threadId };
    },
  };
}

async function heardAndAnswered(
  route: Exclude<TTurnRoute, { kind: "realtime" }>,
  look: boolean,
  send: TSend,
  instructions: string,
): Promise<TOutcome> {
  const heard = await hear();

  useDevice.setState({ talking: false });

  if (!heard) return "silent";

  if (route.kind === "t3") {
    await send(heard, look);

    return "sent";
  }

  const text = await answer(route.baseUrl, route.model, heard, instructions);

  if (!text) return "failed";

  await reply(text);

  return "answered";
}

async function attempt(look: boolean, send: TSend, instructions: string): Promise<TOutcome> {
  const route = deriveTurnRoute(useSettings.getState().settings, look);

  try {
    if (route.kind !== "realtime") return await heardAndAnswered(route, look, send, instructions);

    await converse(route.engine, realtimeTools(send), instructions);

    return "answered";
  } catch (error) {
    if (!(error instanceof AppError)) return "failed";

    if (error.code === "t3_unreachable") return "offline";

    return error.code === "settings_invalid" ? "setup" : "failed";
  }
}

export async function runTurn(look: boolean, send: TSend, instructions = "") {
  if (active) return;

  active = true;
  hush();
  useDevice.setState({ talking: true });

  const outcome = await attempt(look, send, instructions);

  useDevice.setState({ talking: false });
  active = false;

  if (outcome !== "answered") await reply(t(replies[outcome])).catch(() => undefined);
}

export function startTurn(look = false) {
  start?.(look);
}

// Glasses turns run without a screen: hear on the glasses mic, answer in the speakers.
export function useGlassesTurn() {
  const dispatch = useDispatch();
  const variables = useTemplate();

  const begin = useEffectEvent((look: boolean) => {
    const template = useSettings.getState().settings.assistant.globalInstructions;

    void runTurn(look, dispatch, renderInstructions(template, variables));
  });

  useEffect(() => {
    start = begin;

    return () => {
      start = undefined;
    };
  }, []);
}
