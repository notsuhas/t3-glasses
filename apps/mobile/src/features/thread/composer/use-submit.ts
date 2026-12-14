import { useState } from "react";

import { useTranslation } from "../../../i18n/setup.ts";
import { localTime, now } from "../../../platform/clock.ts";
import { initialReply } from "../../../state/demo/data.ts";
import { useSettings } from "../../../state/preferences.ts";
import { notifyError } from "../../../state/streams/announce.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { useDispatch } from "../../../state/t3/dispatch.ts";
import { saveThread } from "../../../state/threads.ts";
import { openThread } from "../../../ui/navigation/actions.ts";
import type { IThread } from "../model.ts";

// Resolves true when the prompt left the composer, so it can clear.
export function useSubmit(thread: IThread | undefined) {
  const { t } = useTranslation();
  const agent = useAgent();
  const demo = useSettings((state) => state.demo);
  const project = useSettings((state) => state.settings.brain.project);
  const dispatch = useDispatch();
  const [sending, setSending] = useState(false);

  function simulate(prompt: string, look: boolean) {
    if (thread) {
      saveThread({
        ...thread,
        turns: [...(thread.turns ?? []), { message: prompt, attachment: look }],
        status: thread.status === "needsApproval" ? thread.status : "running",
      });

      return;
    }

    const id = String(now());

    saveThread({
      ...agent,
      id,
      prompt,
      title: prompt.slice(0, 48),
      project,
      duration: t("thread.justNow"),
      group: "today",
      time: localTime(),
      status: "running",
      attachment: look,
      summary: initialReply,
    });

    openThread(id);
  }

  async function submit(prompt: string, look: boolean) {
    if (sending) return false;

    if (demo) {
      simulate(prompt, look);

      return true;
    }

    setSending(true);

    try {
      const id = await dispatch(prompt, look, thread?.id);

      if (!id) return false;

      if (id !== thread?.id) openThread(id);

      return true;
    } catch {
      notifyError();

      return false;
    } finally {
      setSending(false);
    }
  }

  return { sending, submit };
}
