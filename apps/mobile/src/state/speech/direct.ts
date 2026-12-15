import { directModelAdapter } from "../../adapters.ts";
import { schedule } from "../../platform/clock.ts";

const ANSWER_MS = 30_000;

export async function answer(baseUrl: string, model: string, text: string, instructions: string) {
  const controller = new AbortController();
  const stop = schedule(() => controller.abort(), ANSWER_MS);

  let reply = "";

  try {
    const stream = directModelAdapter(baseUrl, model).answer(
      { text, instructions },
      controller.signal,
    );

    for await (const delta of stream) reply += delta;
  } finally {
    stop();
  }

  return reply.trim();
}
