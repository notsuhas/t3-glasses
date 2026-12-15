import { useEffect, useEffectEvent } from "react";

import { AppError } from "@repo/core/errors";
import { deriveSpeechEngines } from "@repo/core/settings";

import type { TTranslate } from "../../i18n/keys.ts";
import { t } from "../../i18n/setup.ts";
import { schedule } from "../../platform/clock.ts";
import { useDevice } from "../native/device.ts";
import { useSettings } from "../preferences.ts";
import { useDispatch } from "../t3/dispatch.ts";
import { hush, listen, reply } from "./speech.ts";

type TOutcome = "sent" | "silent" | "offline" | "failed";

type TSend = (prompt: string, look: boolean) => Promise<unknown>;

const LISTEN_MS = 12_000;
const PAUSE_MS = 1_600;

const replies: Record<TOutcome, Parameters<TTranslate>[0]> = {
  sent: "glasses.onIt",
  silent: "glasses.didntCatchThat",
  offline: "glasses.cantReachT3",
  failed: "glasses.couldntSend",
};

let start: ((look: boolean) => void) | undefined;

let active = false;

// Ends on the first final transcript, or once the speaker pauses.
async function hear() {
  const { settings } = useSettings.getState();
  const controller = new AbortController();
  const stopTimeout = schedule(() => controller.abort(), LISTEN_MS);

  let heard = "";
  let stopPause = () => {};

  try {
    await listen(
      deriveSpeechEngines(settings).stt,
      settings.speech.language,
      controller.signal,
      (transcript) => {
        heard = transcript.text.trim();
        stopPause();

        if (transcript.kind === "final" && heard) controller.abort();
        else stopPause = schedule(() => controller.abort(), PAUSE_MS);
      },
    );
  } catch (error) {
    if (!controller.signal.aborted) throw error;
  } finally {
    stopTimeout();
    stopPause();
  }

  return heard;
}

async function attempt(look: boolean, send: TSend): Promise<TOutcome> {
  try {
    const heard = await hear();

    useDevice.setState({ talking: false });

    if (!heard) return "silent";

    await send(heard, look);

    return "sent";
  } catch (error) {
    return error instanceof AppError && error.code === "t3_unreachable" ? "offline" : "failed";
  }
}

export async function runTurn(look: boolean, send: TSend) {
  if (active) return;

  active = true;
  hush();
  useDevice.setState({ talking: true });

  const outcome = await attempt(look, send);

  useDevice.setState({ talking: false });
  active = false;

  await reply(t(replies[outcome])).catch(() => undefined);
}

export function startTurn(look = false) {
  start?.(look);
}

// Glasses turns run without a screen: hear on the glasses mic, send to T3, answer in the speakers.
export function useGlassesTurn() {
  const dispatch = useDispatch();
  const begin = useEffectEvent((look: boolean) => void runTurn(look, dispatch));

  useEffect(() => {
    start = begin;

    return () => {
      start = undefined;
    };
  }, []);
}
