import type { TProvider, TRuntimeMode } from "@repo/t3-client";

import type { IProvider, ISelection } from "../../features/picker/model.ts";
import { t } from "../../i18n/setup.ts";
import { providers as samples, defaultAgent } from "../demo/data.ts";
import { useSettings } from "../preferences.ts";
import { useSession } from "../session.ts";
import { useT3 } from "./context.ts";

function toOption(provider: TProvider): IProvider {
  return {
    name: provider.instanceId,
    label: provider.displayName ?? provider.driver,
    modes: provider.supportedRuntimeModes ?? ["approval-required"],
    models: provider.models.map((model) => [model.slug, model.name, ""]),
  };
}

export function useProviders() {
  const { config } = useT3();
  const demo = useSettings((state) => state.demo);

  if (demo) return samples;

  return (
    config?.providers
      .filter(
        (p) =>
          p.enabled &&
          p.installed &&
          p.models.length &&
          p.status !== "error" &&
          p.status !== "disabled",
      )
      .map(toOption) ?? []
  );
}

export function useAgent(): ISelection {
  const { config } = useT3();

  const {
    settings: { brain },
    demo,
  } = useSettings();

  const providers = useProviders();
  const agent = brain.agent;

  if (demo && !agent.providerId) return defaultAgent;

  if (demo && agent.providerId === "directModel")
    return { provider: agent.providerId, model: agent.modelId ?? "", effort: agent.effort ?? "" };

  const option = providers.find((item) => item.name === agent.providerId) ?? providers[0];

  const preferred = config?.providers
    .find((p) => p.instanceId === option?.name)
    ?.models.find((item) => item.isDefault);

  const model = option?.models.find(
    ([id]) => option.name === agent.providerId && id === agent.modelId,
  );

  return {
    provider: option?.name ?? t("options.unknown"),
    model: model?.[0] ?? preferred?.slug ?? option?.models[0]?.[0] ?? "",
    effort: demo ? (agent.effort ?? defaultAgent.effort) : "",
  };
}

export function useLaunchMode() {
  const { provider } = useAgent();
  const providers = useProviders();
  const requested = useSettings((state) => state.settings.permissions.launchMode);
  const access = useSession((state) => state.fullAccess);
  const supported = providers.find((item) => item.name === provider)?.modes ?? [];
  const modes = supported.filter((mode) => mode !== "full-access");
  const dangerous = supported.includes("full-access");

  const selected: TRuntimeMode | undefined =
    dangerous && access === provider
      ? "full-access"
      : modes.includes(requested)
        ? requested
        : modes[0];

  return { modes, selected, dangerous };
}
