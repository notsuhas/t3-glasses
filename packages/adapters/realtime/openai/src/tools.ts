import { fromByteArray } from "base64-js";
import { z } from "zod";

import type { IPcmFrame, ILookFrame, IRealtimeTools } from "@repo/core/slots";

import type { ISession } from "../../session.ts";

const LOOK = "look";
const ASK_T3 = "ask_t3";

export const functionCall = z.object({
  type: z.literal("function_call"),
  call_id: z.string(),
  name: z.string(),
  arguments: z.string(),
});

const task = z.object({ text: z.string().trim().min(1) });

type TCall = z.infer<typeof functionCall>;

export const declarations = [
  {
    type: "function",
    name: LOOK,
    description: "Capture a still image only when the user asks you to look.",
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: ASK_T3,
    description: "Dispatch a task the user explicitly asks T3 to work on.",
    parameters: {
      type: "object",
      properties: { text: { type: "string" } },
      required: ["text"],
      additionalProperties: false,
    },
  },
];

export async function respondToTools(
  session: ISession<IPcmFrame>,
  calls: readonly TCall[],
  tools: IRealtimeTools,
  signal: AbortSignal,
): Promise<void> {
  const results = await Promise.all(calls.map((call) => runTool(call, tools, signal)));

  if (signal.aborted) return;

  for (const { callId, output, frame } of results) {
    session.send({
      type: "conversation.item.create",
      item: { type: "function_call_output", call_id: callId, output: JSON.stringify(output) },
    });

    if (frame) sendFrame(session, frame);
  }

  session.send({ type: "response.create" });
}

async function runTool(call: TCall, tools: IRealtimeTools, signal: AbortSignal) {
  const callId = call.call_id;

  try {
    switch (call.name) {
      case LOOK: {
        const frame = await tools.look(signal);

        if (frame.mimeType !== "image/jpeg" && frame.mimeType !== "image/png") {
          return { callId, output: { error: "The camera image must be JPEG or PNG" } };
        }

        return { callId, output: { captured: true }, frame };
      }
      case ASK_T3: {
        const { text } = task.parse(JSON.parse(call.arguments));

        return { callId, output: await tools.askT3(text, signal) };
      }
      default:
        return { callId, output: { error: "Unknown tool" } };
    }
  } catch {
    return { callId, output: { error: "The tool could not complete the request" } };
  }
}

function sendFrame(session: ISession<IPcmFrame>, frame: ILookFrame): void {
  session.send({
    type: "conversation.item.create",
    item: {
      type: "message",
      role: "user",
      content: [
        {
          type: "input_image",
          image_url: `data:${frame.mimeType};base64,${fromByteArray(frame.bytes)}`,
        },
      ],
    },
  });
}
