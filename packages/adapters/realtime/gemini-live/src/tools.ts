import { fromByteArray } from "base64-js";
import { z } from "zod";

import type { IRealtimeTools } from "@repo/core/slots";

export const LOOK = "look";
export const ASK_T3 = "ask_t3";

const FRAME_NAME = "look-frame";
const task = z.object({ text: z.string().trim().min(1) });

export interface IToolCall {
  id: string;
  name: string;
  args?: unknown;
}

export async function runTool(call: IToolCall, tools: IRealtimeTools, signal: AbortSignal) {
  const { id, name } = call;

  try {
    switch (name) {
      case LOOK: {
        const frame = await tools.look(signal);

        return {
          id,
          name,
          response: { frame: { $ref: FRAME_NAME } },
          parts: [
            {
              inlineData: {
                mimeType: frame.mimeType,
                data: fromByteArray(frame.bytes),
                displayName: FRAME_NAME,
              },
            },
          ],
        };
      }
      case ASK_T3: {
        const { text } = task.parse(call.args);
        const receipt = await tools.askT3(text, signal);

        return { id, name, response: receipt };
      }
      default:
        return { id, name, response: { error: "Unknown tool" } };
    }
  } catch {
    return { id, name, response: { error: "The tool could not complete the request" } };
  }
}
