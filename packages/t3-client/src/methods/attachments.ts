import { errorForStatus, isOk, sendHttp } from "../connection/http.ts";
import { httpUrl } from "../connection/urls.ts";
import { RPC } from "../protocol/constants.ts";
import { unwrap } from "../schemas/failure.ts";
import { uploadUrlResult } from "../schemas/results.ts";
import type { IRpcContext } from "./context.ts";

export interface IChatAttachment {
  type: "image" | "file";
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
}

export interface IUploadAttachment {
  type: "image" | "file";
  name: string;
  mimeType: string;
  bytes: Uint8Array;
}

// Mints a signed URL over the socket, then posts the raw bytes to it.
export async function uploadAttachment(
  context: IRpcContext,
  input: IUploadAttachment,
): Promise<IChatAttachment> {
  const { type, name, mimeType, bytes } = input;

  const sizeBytes = bytes.byteLength;

  const outcome = await context.call(RPC.createUploadUrl, { type, name, mimeType, sizeBytes });

  const minted = unwrap(outcome, uploadUrlResult, RPC.createUploadUrl);

  const response = await sendHttp(context.fetch, httpUrl(context.baseUrl, minted.relativeUrl), {
    method: "POST",
    headers: { "content-type": mimeType },
    body: bytes,
  });

  if (!isOk(response)) throw errorForStatus(response.status, "the upload");

  return { type, id: minted.attachmentId, name, mimeType, sizeBytes };
}
