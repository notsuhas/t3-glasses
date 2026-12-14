import { createMMKV } from "react-native-mmkv";
import { z } from "zod";

const storage = createMMKV({ id: "app.settings.events" });
const key = "recent";

const events = z.array(
  z.object({
    key: z.string(),
    time: z.string(),
    kind: z.string(),
    detail: z.string(),
    category: z.string(),
  }),
);

export type TEvent = z.infer<typeof events>[number];

export const eventLimit = 50;

export function savedEvents(): TEvent[] {
  try {
    const raw = storage.getString(key);

    if (!raw) return [];

    const parsed = events.safeParse(JSON.parse(raw));

    return parsed.success ? parsed.data.slice(0, eventLimit) : [];
  } catch {
    return [];
  }
}

export function saveEvent(event: TEvent) {
  storage.set(key, JSON.stringify([event, ...savedEvents().slice(0, eventLimit - 1)]));
}

export function clearEventLog() {
  storage.remove(key);
}
