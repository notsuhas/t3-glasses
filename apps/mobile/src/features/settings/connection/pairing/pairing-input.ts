import { parsePairingUrl } from "@repo/t3-client";

export type TPairMethod = "qr" | "link" | "url";

export function pairMethod(value?: string): TPairMethod {
  if (value === "qr" || value === "url") return value;

  return "link";
}

export function pairingLink(address: string, code: string) {
  return address.trim().split(/[?#]/u)[0] + "#token=" + encodeURIComponent(code.trim());
}

export function pairingAddress(link: string) {
  try {
    const { baseUrl } = parsePairingUrl(link);

    if (!baseUrl.includes("@")) return baseUrl;
  } catch {
    return undefined;
  }

  return undefined;
}
