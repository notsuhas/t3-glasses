import { scheduleNotificationAsync } from "expo-notifications";

import { deriveAnnouncement } from "@repo/core/announcement";
import type { TRunEvent } from "@repo/core/run";
import type { TShellItem, TThreadRow } from "@repo/t3-client";

import { announcement } from "../../features/notifications/message.ts";
import { t } from "../../i18n/setup.ts";
import { useDevice } from "../native/device.ts";
import { useSettings } from "../preferences.ts";
import { useSession } from "../session.ts";
import { reply } from "../speech/speech.ts";
import type { IShell } from "./shell.ts";

export function notifyError() {
  useSession.getState().notify(t("connection.failed"));
}

function transition(previous: TThreadRow | undefined, row: TThreadRow): TRunEvent | undefined {
  const pending = row.pendingRuntimeRequest;

  if (pending && previous?.pendingRuntimeRequest?.id !== pending.id)
    return { kind: "needs-you", prompt: pending.kind };

  if (!previous || (previous.latestRunId === row.latestRunId && previous.status === row.status))
    return;

  if (row.status !== "completed" && row.status !== "failed") return;

  return completion(row);
}

function completion(row: TThreadRow): TRunEvent {
  const latest = row.latestVisibleMessage;

  return {
    kind: row.status === "completed" ? "finished" : "failed",
    ...(latest?.role === "assistant" ? { reply: latest.text } : {}),
  };
}

export function onUpdate(before: IShell, item: TShellItem) {
  if (item.kind !== "thread.updated" || item.location !== "active") return;

  const event = transition(
    before.threads.find((row) => row.id === item.thread.id),
    item.thread,
  );

  if (!event) return;

  const { devices, source } = useDevice.getState();

  const result = deriveAnnouncement(event, useSettings.getState().settings, {
    glassesOn: devices.some((item) => item.linkState === "connected" && item.donState === "donned"),
    audioAvailable: source === "glasses",
  });

  if (result.kind === "none") return;

  const body = announcement(result.message, t);

  useSession.getState().notify(body);

  if (result.kind === "queue") return enqueue(body);

  if (result.kind === "notification")
    void scheduleNotificationAsync({
      content: { title: item.thread.title, body },
      trigger: null,
    }).catch(notifyError);
}

function say(body: string) {
  void reply(body).catch(notifyError);
}

function enqueue(body: string) {
  if (!useDevice.getState().talking) return say(body);

  const unsubscribe = useDevice.subscribe((state) => {
    if (state.talking) return;

    unsubscribe();
    say(body);
  });
}
