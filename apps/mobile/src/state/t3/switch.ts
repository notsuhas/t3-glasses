import { router } from "expo-router";
import { useState } from "react";

import type { IT3Client, TModelSelection } from "@repo/t3-client";

import type { ISelection } from "../../features/picker/model.ts";
import { selectModel, type IThread } from "../../features/thread/model.ts";
import { back } from "../../ui/navigation/actions.ts";
import { useSettings } from "../preferences.ts";
import { notifyError } from "../streams/announce.ts";
import { saveThread } from "../threads.ts";
import { useT3 } from "./context.ts";

const pending = new WeakMap<IT3Client, Map<string, TModelSelection>>();

export function applyPending(api: IT3Client, threadId: string) {
  const queue = pending.get(api);
  const modelSelection = queue?.get(threadId);

  if (!modelSelection) return;

  queue?.delete(threadId);

  void api
    .setModelSelection({ threadId, modelSelection })
    .then((result) => {
      if (result.kind === "busy") queue?.set(threadId, modelSelection);
    })
    .catch(notifyError);
}

export function useSwitch(thread: IThread | undefined) {
  const { api } = useT3();
  const demo = useSettings((state) => state.demo);
  const set = useSettings((state) => state.set);
  const [saving, save] = useState(false);

  function saveDefault(selection: ISelection) {
    const { provider, model, effort } = selection;

    set("brain", { agent: { providerId: provider, modelId: model, effort: effort || null } });
  }

  async function change(selection: ISelection, action?: "interrupt" | "wait") {
    if (saving) return;

    const { provider, model } = selection;
    const modelSelection = { instanceId: provider, model };

    save(true);

    try {
      if (!thread) saveDefault(selection);
      else if (demo) {
        if (!action && thread.status === "running")
          return router.replace({ pathname: "/busy", params: { id: thread.id, ...selection } });

        saveThread(selectModel(thread, selection, action === "interrupt"));
      } else if (api) {
        const busy = await changeLive(api, thread, modelSelection, action);

        if (busy)
          return router.replace({ pathname: "/busy", params: { id: thread.id, ...selection } });
      } else return notifyError();

      back();
    } catch {
      notifyError();
    } finally {
      save(false);
    }
  }

  return { change, saving };
}

async function changeLive(
  api: IT3Client,
  thread: IThread,
  modelSelection: TModelSelection,
  action?: "wait" | "interrupt",
) {
  const threadId = thread.id;

  if (!action || !thread.runId) {
    const result = await api.setModelSelection({ threadId, modelSelection });

    if (result.kind === "busy") return true;

    pending.get(api)?.delete(threadId);

    return false;
  }

  const queue = pending.get(api) ?? new Map<string, TModelSelection>();

  pending.set(api, queue);
  queue.set(threadId, modelSelection);

  if (action === "interrupt")
    await api.interruptRun({ threadId, runId: thread.runId }).catch((error) => {
      queue.delete(threadId);

      throw error;
    });

  return false;
}
