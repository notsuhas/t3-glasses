const COURTESY = String.raw`(?:(?:please\s+)?(?:can|could|would) you\s+)?(?:please\s+)?`;

function escapeRegExp(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);
}

// Drops "hey <name>," and polite lead-ins so derivations see the request itself.
export function stripAddress(transcript: string, assistantName: string): string {
  const name = escapeRegExp(assistantName.trim());

  const address = name ? String.raw`(?:(?:hey\s+)?${name}[,\s]+)?` : "";

  const prefix = new RegExp(`^${address}${COURTESY}`, "iu");

  return transcript.trim().replaceAll("’", "'").replace(prefix, "");
}
