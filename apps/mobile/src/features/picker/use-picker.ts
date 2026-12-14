import { useLocalSearchParams } from "expo-router";

import { useSettings } from "../../state/preferences.ts";
import { useAgent, useProviders } from "../../state/t3/agents.ts";
import { useSwitch } from "../../state/t3/switch.ts";
import { useThread } from "../../state/threads.ts";

export function usePicker() {
  const { id = "", provider } = useLocalSearchParams<{ id?: string; provider?: string }>();
  const thread = useThread(id);
  const { change, saving } = useSwitch(thread);
  const agent = useAgent();
  const active = thread ?? agent;
  const demo = useSettings((state) => state.demo);
  const providers = useProviders();

  return { id, thread, provider, active, change, saving, demo, providers };
}
