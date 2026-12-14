import { describe, expect, test } from "bun:test";

import { createT3Client } from "@repo/t3-client";

import { createFakeT3, FAKE_T3, FIXTURE_IDS, recordSuccess } from "../index.ts";

function setup() {
  const t3 = createFakeT3();

  return { t3, client: createT3Client(t3.options), lastRequest: t3.lastRequest };
}

describe("search", () => {
  test("search skips queries T3 would refuse", async () => {
    const { t3, client, lastRequest } = setup();

    t3.server.replay(
      recordSuccess("orchestration.searchThreads", {
        matches: [
          {
            threadId: FIXTURE_IDS.thread,
            projectId: FIXTURE_IDS.project,
            source: "user",
            snippet: "flaky test",
            messageCreatedAt: null,
            quality: 1,
            hits: 2,
          },
        ],
      }),
    );

    expect(await client.searchThreads({ query: " a " })).toEqual([]);

    expect(await client.searchThreads({ query: "flaky test", limit: 5 })).toMatchObject([
      { threadId: FIXTURE_IDS.thread, quality: 1 },
    ]);

    expect(lastRequest()?.payload).toEqual({ query: "flaky test", limit: 5 });
    client.close();
  });
});

describe("uploads", () => {
  test("upload mints a signed URL and posts the bytes to it", async () => {
    const { t3, client, lastRequest } = setup();
    const bytes = new Uint8Array([1, 2, 3]);
    const relativeUrl = "/api/attachments/upload/abc.sig";

    t3.server.replay(
      recordSuccess("attachments.createUploadUrl", {
        attachmentId: "attachment-1",
        relativeUrl,
        expiresAt: 1,
      }),
    );

    t3.http.route("POST", relativeUrl, () => ({ status: 204 }));

    const attachment = await client.uploadAttachment({
      type: "image",
      name: "look.jpg",
      mimeType: "image/jpeg",
      bytes,
    });

    expect(lastRequest()?.payload).toEqual({
      type: "image",
      name: "look.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 3,
    });

    expect(t3.http.calls.at(-1)).toMatchObject({
      url: `${FAKE_T3.baseUrl}${relativeUrl}`,
      request: { body: bytes },
    });

    expect(attachment).toEqual({
      type: "image",
      id: "attachment-1",
      name: "look.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 3,
    });

    client.close();
  });
});
