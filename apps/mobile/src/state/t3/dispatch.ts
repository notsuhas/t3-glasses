import { AppError } from "@repo/core/errors";
import { renderInstructions } from "@repo/core/instructions";
import type { TThreadTarget } from "@repo/core/thread";
import type { IT3Client, TDispatchMode } from "@repo/t3-client";

import { useTemplate } from "../../features/settings/assistant/template.ts";
import { t } from "../../i18n/setup.ts";
import { photo } from "../native/photo.ts";
import { useSettings } from "../preferences.ts";
import { useSession } from "../session.ts";
import { useAgent, useLaunchMode } from "./agents.ts";
import { useT3 } from "./context.ts";
import { targetFor } from "./target.ts";

const current = new WeakMap<IT3Client, string>();

function canLaunch(mode: string | undefined, model: string, projectId: string) {
  return !!mode && !!model && !!projectId;
}

function dispatchMode(target: Extract<TThreadTarget, { kind: "existing" }>): TDispatchMode {
  return target.mode === "steer_active"
    ? { type: target.mode, targetRunId: target.runId }
    : { type: target.mode };
}

export function useDispatch() {
  const { api, shell } = useT3();
  const { selected } = useLaunchMode();
  const { provider, model } = useAgent();
  const variables = useTemplate();

  return async (prompt: string, look: boolean, id?: string) => {
    if (!api) throw new AppError("t3_unreachable", "Offline");

    const { settings } = useSettings.getState();

    const target = targetFor(
      shell,
      settings,
      id,
      current.get(api),
      useSession.getState().freshChat,
    );

    if (!target) throw new AppError("t3_rejected", "Thread unavailable");

    if (target.kind === "new" && !canLaunch(selected, model, target.projectId)) {
      useSession.getState().notify(t("thread.checkLaunch"));

      return;
    }

    const attachments = look ? [await photo(api)] : [];

    if (target.kind === "existing") {
      const mode = dispatchMode(target);

      await api.dispatchMessage({ threadId: target.threadId, text: prompt, mode, attachments });
      current.set(api, target.threadId);

      return target.threadId;
    }

    if (!selected) return;

    const header = renderInstructions(settings.assistant.globalInstructions, {
      ...variables,
      project: settings.brain.project,
      runtime_mode: selected,
    });

    const text = [header, prompt].filter(Boolean).join("\n\n");

    const result = await api.launchThread({
      projectId: target.projectId,
      title: prompt.slice(0, 48),
      runtimeMode: selected,
      modelSelection: { instanceId: provider, model },
      initialMessage: { text, attachments },
    });

    current.set(api, result.threadId);
    useSession.setState({ freshChat: false });

    return result.threadId;
  };
}
