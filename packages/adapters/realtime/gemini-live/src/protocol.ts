import { toByteArray } from "base64-js";
import { z } from "zod";

import { AppError } from "@repo/core/errors";
import type { IPcmFrame, IRealtimeTools } from "@repo/core/slots";

import { decodePcm } from "../../pcm.ts";
import type { ISession } from "../../session.ts";
import { type IToolCall, LOOK, ASK_T3, runTool } from "./tools.ts";

const DEFAULT_MODEL = "gemini-4-live";
const OUTPUT_RATE = 24_000;
const PCM = "audio/pcm";

const event = z.object({
  setupComplete: z.object({}).optional(),
  error: z.unknown().optional(),
  serverContent: z
    .object({
      interrupted: z.boolean().optional(),
      modelTurn: z
        .object({
          parts: z.array(
            z.object({
              inlineData: z.object({ data: z.string(), mimeType: z.string() }).optional(),
            }),
          ),
        })
        .optional(),
    })
    .optional(),
  toolCall: z
    .object({
      functionCalls: z.array(z.object({ id: z.string(), name: z.string(), args: z.unknown() })),
    })
    .optional(),
  toolCallCancellation: z.object({ ids: z.array(z.string()) }).optional(),
});

interface ISetupOptions {
  model?: string;
  voice?: string;
  instructions?: string;
}

export function setup(options: ISetupOptions) {
  const { model = DEFAULT_MODEL, voice, instructions } = options;

  return {
    setup: {
      model: model.startsWith("models/") ? model : `models/${model}`,
      generationConfig: {
        responseModalities: ["AUDIO"],
        ...(voice && {
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        }),
      },
      ...(instructions && { systemInstruction: { parts: [{ text: instructions }] } }),
      tools: [
        {
          functionDeclarations: [
            {
              name: LOOK,
              description: "Capture a still image only when the user asks you to look.",
            },
            {
              name: ASK_T3,
              description: "Dispatch a task the user explicitly asks T3 to work on.",
              parameters: {
                type: "OBJECT",
                properties: { text: { type: "STRING" } },
                required: ["text"],
              },
            },
          ],
        },
      ],
    },
  };
}

export function createReceiver(tools: IRealtimeTools, onBargeIn: (() => void) | undefined) {
  const pending = new Map<string, AbortController>();

  return (value: unknown, session: ISession<IPcmFrame>): void => {
    const message = event.parse(value);

    if (message.error) throw new AppError("t3_rejected", "Gemini rejected the live session");

    if (message.setupComplete) session.ready();

    for (const id of message.toolCallCancellation?.ids ?? []) pending.get(id)?.abort();

    applyServerAudio(session, message.serverContent, onBargeIn);

    for (const call of message.toolCall?.functionCalls ?? []) {
      startTool(session, call, tools, pending);
    }
  };
}

function applyServerAudio(
  session: ISession<IPcmFrame>,
  content: z.infer<typeof event>["serverContent"],
  onBargeIn: (() => void) | undefined,
): void {
  if (content?.interrupted) {
    session.clearAudio();
    onBargeIn?.();

    return;
  }

  for (const { inlineData } of content?.modelTurn?.parts ?? []) {
    if (inlineData && inlineData.mimeType.split(";")[0] === PCM) {
      session.output(decodePcm(toByteArray(inlineData.data), OUTPUT_RATE));
    }
  }
}

function startTool(
  session: ISession<IPcmFrame>,
  call: IToolCall,
  tools: IRealtimeTools,
  pending: Map<string, AbortController>,
): void {
  if (pending.has(call.id)) return;

  const controller = new AbortController();

  pending.set(call.id, controller);

  void respond(session, call, tools, controller)
    .catch(() => controller.abort())
    .finally(() => pending.delete(call.id));
}

async function respond(
  session: ISession<IPcmFrame>,
  call: IToolCall,
  tools: IRealtimeTools,
  controller: AbortController,
) {
  const signal = AbortSignal.any([session.signal, controller.signal]);
  const response = await runTool(call, tools, signal);

  if (!signal.aborted) session.send({ toolResponse: { functionResponses: [response] } });
}
