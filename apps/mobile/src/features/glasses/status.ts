import type { IGlassesDevice, TRegistrationState } from "@repo/native-glasses";

type TStatus = "connected" | "connecting" | "pairing" | "disconnected" | "unpaired" | "unavailable";

interface IStatus {
  device: IGlassesDevice | undefined;
  status: TStatus;
}

export function deriveStatus(
  devices: IGlassesDevice[],
  registration: TRegistrationState,
  chosen: string | null | undefined,
): IStatus {
  const device = chosen
    ? devices.find(({ deviceId }) => deviceId === chosen)
    : (devices.find(({ linkState }) => linkState === "connected") ??
      devices.find(({ linkState }) => linkState === "connecting") ??
      devices[0]);

  if (device?.linkState === "connected") return { device, status: "connected" };
  if (device?.linkState === "connecting") return { device, status: "connecting" };
  if (registration === "registering") return { device, status: "pairing" };
  if (registration === "unavailable") return { device, status: "unavailable" };
  if (registration === "registered") return { device, status: "disconnected" };

  return { device, status: "unpaired" };
}
