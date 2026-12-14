import { z } from "zod";

const UNKNOWN = "unknown";

// Drops elements that don't parse, like T3's ForwardCompatibleArray.
export function tolerantArray<T extends z.ZodType>(item: T) {
  return z.array(z.unknown()).transform((values) =>
    values.flatMap((value) => {
      const parsed = item.safeParse(value);

      return parsed.success ? [parsed.data] : [];
    }),
  );
}

// An unrecognised literal becomes "unknown" instead of failing the parent.
export function knownOrUnknown<const T extends readonly [string, ...string[]]>(values: T) {
  return z.enum(values).or(z.literal(UNKNOWN)).catch(UNKNOWN);
}

export const RUNTIME_MODES = [
  "approval-required",
  "auto-accept-edits",
  "auto",
  "full-access",
] as const;

export type TRuntimeMode = (typeof RUNTIME_MODES)[number];

export const runtimeMode = knownOrUnknown(RUNTIME_MODES);

// Older servers send `provider` instead of `instanceId`.
export const modelSelection = z
  .object({ instanceId: z.string().optional(), provider: z.string().optional(), model: z.string() })
  .transform((value) => ({
    instanceId: value.instanceId ?? value.provider ?? UNKNOWN,
    model: value.model,
  }));

export type TModelSelection = z.infer<typeof modelSelection>;

export const nullableString = z.string().nullable().catch(null);

const sequenced = z.object({ sequence: z.number() });

// What an unknown or malformed stream item becomes; keeps its sequence for resume.
export function ignoredItem(value: unknown): { kind: "ignored"; sequence?: number } {
  const parsed = sequenced.safeParse(value);

  return parsed.success ? { kind: "ignored", sequence: parsed.data.sequence } : { kind: "ignored" };
}
