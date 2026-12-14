import { File } from "expo-file-system";

import { AppError } from "@repo/core/errors";
import type { IOptionInfo, ITtsAdapter, IVoiceOptions } from "@repo/core/slots";
import { audio } from "@repo/native-audio";
import { ensureModelFiles, modelFileUri } from "@repo/native-models";

import { KOKORO_MODEL, LEXICONS } from "./catalog.ts";
import { kokoro } from "./native.ts";
import { toPhonemes } from "./phonemes/g2p.ts";
import { parseLexicon, type TLexicon } from "./phonemes/lexicon.ts";
import { toTokenChunks } from "./phonemes/tokens.ts";
import { speakChunks, type ISpeakPorts } from "./speak.ts";
import { deriveSynthesis } from "./voice.ts";

const MODEL_FOLDER = "kokoro";

const INFO = {
  id: "kokoro",
  label: "Kokoro",
  latency: "fast",
  data: "device",
  cost: "free",
  offline: true,
  notes:
    "Runs on the phone, English only. Downloads about 93 MB on first use (Apache-2.0 weights).",
} satisfies IOptionInfo;

const PORTS: ISpeakPorts = {
  synthesize: async (request) => kokoro.synthesize(request),
  cancel: (utteranceId) => kokoro.cancel(utteranceId),
  stopPlayback: async () => audio.stopPlayback(),
  onPlaybackEnd: (listener) => audio.addListener("onPlaybackEnd", listener),
};

let sequence = 0;

export function createKokoroTtsAdapter(): ITtsAdapter {
  let lexicon: Promise<TLexicon> | undefined;

  const cachedLexicon = () => {
    lexicon ??= loadLexicon().catch((error: unknown) => {
      lexicon = undefined;

      throw error;
    });

    return lexicon;
  };

  return {
    describe: () => INFO,
    speak: async (text, options, signal) => speak(text, options, signal, cachedLexicon),
  };
}

async function speak(
  text: string,
  options: IVoiceOptions,
  signal: AbortSignal,
  lexicon: () => Promise<TLexicon>,
): Promise<void> {
  const synthesis = deriveSynthesis(options);

  if (synthesis.kind === "unsupported") {
    throw new AppError("settings_invalid", `Kokoro speaks English, not ${synthesis.language}.`);
  }

  const fetched = await ensureModelFiles(
    MODEL_FOLDER,
    [KOKORO_MODEL, ...LEXICONS, synthesis.voice],
    signal,
  );

  if (fetched.kind === "failed") {
    throw new AppError("audio_unavailable", `Could not get ${fetched.file}.`, {
      cause: fetched.cause,
    });
  }

  const chunks = toTokenChunks(toPhonemes(text, await lexicon()));

  if (chunks.length === 0) return;

  await kokoro.load(modelFileUri(MODEL_FOLDER, KOKORO_MODEL));

  const utteranceId = `kokoro-${++sequence}`;
  const voiceUri = modelFileUri(MODEL_FOLDER, synthesis.voice);

  await speakChunks(PORTS, { utteranceId, chunks, voiceUri, speed: synthesis.speed }, signal);
}

// Silver first so gold entries win.
async function loadLexicon(): Promise<TLexicon> {
  const texts = await Promise.all(
    LEXICONS.map((entry) => new File(modelFileUri(MODEL_FOLDER, entry)).text()),
  );

  const sources: unknown[] = texts.map((text) => JSON.parse(text));

  return parseLexicon(sources.reverse());
}
