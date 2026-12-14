export const RECORDED_TAG = { chunk: "Chunk", exit: "Exit", defect: "Defect" } as const;

// A server frame as recorded, minus the requestId the fake fills in.
export type TRecordedFrame =
  | { _tag: "Chunk"; values: unknown[] }
  | { _tag: "Exit"; exit: unknown }
  | { _tag: "Defect"; defect: unknown };

export interface IRecordedCall {
  tag: string;
  frames: TRecordedFrame[];
}

export function recordSuccess(tag: string, value: unknown): IRecordedCall {
  return { tag, frames: [{ _tag: RECORDED_TAG.exit, exit: { _tag: "Success", value } }] };
}

export function recordFailure(tag: string, error: unknown): IRecordedCall {
  return {
    tag,
    frames: [
      { _tag: RECORDED_TAG.exit, exit: { _tag: "Failure", cause: [{ _tag: "Fail", error }] } },
    ],
  };
}

// A live stream: chunks and no Exit, like T3's subscriptions.
export function recordStream(tag: string, chunks: unknown[][]): IRecordedCall {
  return { tag, frames: chunks.map((values) => ({ _tag: RECORDED_TAG.chunk, values })) };
}
