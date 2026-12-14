import { useRef, useState } from "react";
import { Keyboard } from "react-native";

import { useSettings } from "../../../../state/preferences.ts";
import { pair } from "../../../../state/t3/pair.ts";
import { haptics } from "../../../../ui/motion/haptics.ts";
import { pairingAddress } from "./pairing-input.ts";

type TPairState = "idle" | "pairing" | "invalid" | "failed" | "paired";

function savedNewPairing(host: string, previousId: string | null) {
  const { activeServerId, servers } = useSettings.getState().settings.connection;

  return (
    activeServerId !== previousId &&
    servers.some((server) => server.id === activeServerId && server.addresses.includes(host))
  );
}

export function usePairing() {
  const [state, setState] = useState<TPairState>("idle");
  const phase = useRef<"idle" | "scanningBlocked" | "pairing" | "paired">("idle");

  function reset() {
    if (phase.current === "pairing" || phase.current === "paired") return;

    phase.current = "idle";
    setState("idle");
  }

  async function connect(value: string, scanned: boolean) {
    if (phase.current !== "idle") return;

    const host = pairingAddress(value);

    if (!host) {
      phase.current = scanned ? "scanningBlocked" : "idle";
      setState("invalid");
      haptics.runFailed();

      return;
    }

    Keyboard.dismiss();
    phase.current = "pairing";
    setState("pairing");

    const previousId = useSettings.getState().settings.connection.activeServerId;

    try {
      await pair(value);
    } catch {
      if (!savedNewPairing(host, previousId)) {
        phase.current = scanned ? "scanningBlocked" : "idle";
        setState("failed");
        haptics.runFailed();

        return;
      }
    }

    phase.current = "paired";
    setState("paired");
    haptics.runFinished();
  }

  return { state, connect, reset };
}
