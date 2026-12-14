import { useLayoutEffect } from "react";

import type { TStatus } from "./model.ts";
import { useFlowApi } from "./store.ts";

interface ILink {
  label: string;
  onPress: () => void;
}

interface IActionSpec {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  status?: TStatus;
  links?: ILink[];
  note?: string;
}

const separator = "\n";

// Steps feed the persistent footer, so its button morphs instead of remounting.
export function useActions(spec: IActionSpec) {
  const api = useFlowApi();
  const { label, onPress, disabled = false, status = "idle", links = [], note = "" } = spec;
  const titles = links.map((link) => link.label).join(separator);

  useLayoutEffect(() => {
    api.bind({ primary: onPress, links: links.map((link) => link.onPress) });
  });

  useLayoutEffect(() => {
    api.declare({ label, disabled, status, note, links: titles ? titles.split(separator) : [] });
  }, [api, label, disabled, status, note, titles]);
}
