import { z } from "zod";

import { AppError } from "@repo/core/errors";

const PROVIDERS = ["local", "xai", "openrouter", "elevenlabs"] as const;
const VOICE_STATUS = "/api/voice/status";
const SYNTHESIS_PATH = "/api/voice/synthesis";
const AUDIO_PATH = `${SYNTHESIS_PATH}/audio`;
const SYNTHESIS_UNAVAILABLE = 422;

const catalog = z.object({
  error: z.string().optional(),
  models: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      voices: z.array(z.string()),
      voiceNames: z.record(z.string(), z.string()).optional(),
      install: z.object({ state: z.string() }).optional(),
    }),
  ),
});

const stream = z.object({ token: z.string().min(1) });

export type TSynthesisProvider = (typeof PROVIDERS)[number];

interface IVoiceRequest {
  method: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
  signal: AbortSignal;
}

export interface IT3VoiceServer {
  baseUrl: string;
  token: string;
  fetch: (url: string, init: IVoiceRequest) => Promise<TVoiceResponse>;
}

type TVoiceResponse = Pick<Response, "ok" | "status" | "body" | "json">;

interface IVoice {
  provider: TSynthesisProvider;
  modelId: string;
  voiceId?: string;
  label: string;
}

interface ISynthesis {
  text: string;
  model: string;
  voice: string;
  speed: number;
  language: string;
}

export async function listVoices(server: IT3VoiceServer, signal: AbortSignal): Promise<IVoice[]> {
  const status = await voiceRequest(server, VOICE_STATUS, signal);

  ensureOk(status);

  // This status endpoint describes recognition; synthesis availability comes from each catalog.
  await status.body?.cancel();

  const voices = await Promise.all(
    PROVIDERS.map((provider) => providerVoices(server, provider, signal)),
  );

  return voices.flat();
}

async function providerVoices(
  server: IT3VoiceServer,
  provider: TSynthesisProvider,
  signal: AbortSignal,
): Promise<IVoice[]> {
  const response = await voiceRequest(server, `${SYNTHESIS_PATH}/${provider}/models`, signal);

  if (response.status === SYNTHESIS_UNAVAILABLE || response.status === 404) {
    await response.body?.cancel();

    return [];
  }

  ensureOk(response);

  const result = await parseJson(response, catalog, signal);

  if (result.error) return [];

  return result.models.flatMap((model) => {
    if (model.install && model.install.state !== "installed") return [];

    const entry = { provider, modelId: model.id };

    return model.voices.length
      ? model.voices.map((id) => ({ ...entry, voiceId: id, label: model.voiceNames?.[id] ?? id }))
      : [{ ...entry, label: model.name }];
  });
}

export async function startSynthesis(
  server: IT3VoiceServer,
  provider: TSynthesisProvider,
  input: ISynthesis,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  const initial = await voiceRequest(server, `${SYNTHESIS_PATH}/${provider}/stream`, signal, input);

  ensureOk(initial);

  const issued = await parseJson(initial, stream, signal);
  const url = new URL(AUDIO_PATH, server.baseUrl);

  url.searchParams.set("token", issued.token);

  const audio = await send(server, url.href, { method: "GET", signal });

  ensureOk(audio);

  if (!audio.body) throw new AppError("t3_protocol_mismatch", "T3 did not send a speech stream");

  return audio.body;
}

function voiceRequest(
  server: IT3VoiceServer,
  path: string,
  signal: AbortSignal,
  body?: ISynthesis,
): Promise<TVoiceResponse> {
  return send(server, new URL(path, server.baseUrl).href, {
    method: body ? "POST" : "GET",
    headers: {
      authorization: `Bearer ${server.token}`,
      ...(body && { "content-type": "application/json" }),
    },
    ...(body && { body: JSON.stringify(body) }),
    signal,
  });
}

async function send(
  server: IT3VoiceServer,
  url: string,
  init: IVoiceRequest,
): Promise<TVoiceResponse> {
  init.signal?.throwIfAborted();

  try {
    return await server.fetch(url, init);
  } catch {
    init.signal?.throwIfAborted();

    throw new AppError("t3_unreachable", "Could not reach T3 synthesis");
  }
}

async function parseJson<T>(
  response: TVoiceResponse,
  schema: z.ZodType<T>,
  signal: AbortSignal,
): Promise<T> {
  const parsed = schema.safeParse(await response.json().catch(() => undefined));

  signal.throwIfAborted();

  if (!parsed.success)
    throw new AppError("t3_protocol_mismatch", "T3 sent an unreadable synthesis response");

  return parsed.data;
}

function ensureOk(response: TVoiceResponse): void {
  if (response.status === 401 || response.status === 403) {
    throw new AppError("t3_unauthorized", "T3 refused synthesis authentication");
  }

  if (!response.ok) throw new AppError("t3_rejected", "T3 refused the synthesis request");
}
