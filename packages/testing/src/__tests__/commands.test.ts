import { describe, expect, test } from "bun:test";

import { createT3Client } from "@repo/t3-client";

import {
  authorizationError,
  createFakeT3,
  dispatchRejectedError,
  FIXTURE_IDS,
  recordFailure,
  recordSuccess,
  selectionBusyError,
  rejection,
} from "../index.ts";

const DISPATCH = "orchestration.dispatchCommand";

const modelSelection = { instanceId: "claude", model: "opus" };

function setup() {
  const t3 = createFakeT3();

  return { t3, client: createT3Client(t3.options), lastRequest: t3.lastRequest };
}

describe("dispatch", () => {
  test("dispatch sends message.dispatch with the chosen mode", async () => {
    const { t3, client, lastRequest } = setup();

    t3.server.replay(recordSuccess(DISPATCH, { sequence: 31 }));

    const result = await client.dispatchMessage({
      threadId: FIXTURE_IDS.thread,
      text: "use the other approach",
      mode: { type: "steer_active", targetRunId: FIXTURE_IDS.run },
    });

    expect(result).toEqual({ messageId: "id-1", sequence: 31 });

    expect(lastRequest()?.payload).toEqual({
      type: "message.dispatch",
      commandId: "id-2",
      threadId: FIXTURE_IDS.thread,
      messageId: "id-1",
      text: "use the other approach",
      attachments: [],
      dispatchMode: { type: "steer_active", targetRunId: FIXTURE_IDS.run },
      createdBy: "user",
      creationSource: "mobile",
    });

    client.close();
  });

  test("rejections map to error codes", async () => {
    const { t3, client } = setup();

    const input = {
      threadId: FIXTURE_IDS.thread,
      text: "hi",
      mode: { type: "start_immediately" as const },
    };

    t3.server.replay(recordFailure(DISPATCH, dispatchRejectedError));
    t3.server.replay(recordFailure(DISPATCH, authorizationError));

    expect(await rejection(client.dispatchMessage(input))).toMatchObject({ code: "t3_rejected" });

    expect(await rejection(client.dispatchMessage(input))).toMatchObject({
      code: "t3_unauthorized",
    });

    client.close();
  });
});

describe("launch", () => {
  test("launch fills T3's required defaults", async () => {
    const { t3, client, lastRequest } = setup();

    t3.server.replay(
      recordSuccess("orchestration.launchThread", {
        threadId: FIXTURE_IDS.thread,
        resumed: false,
        sequence: 3,
        projection: {},
      }),
    );

    const launched = await client.launchThread({
      projectId: FIXTURE_IDS.project,
      title: "Fix the flaky test",
      modelSelection,
      runtimeMode: "auto",
      initialMessage: { text: "Fix the flaky test" },
    });

    expect(launched).toEqual({ threadId: FIXTURE_IDS.thread, resumed: false, sequence: 3 });

    expect(lastRequest()?.payload).toEqual({
      commandId: "id-1",
      creationSource: "mobile",
      interactionMode: "default",
      workspaceStrategy: { type: "root" },
      projectId: FIXTURE_IDS.project,
      title: "Fix the flaky test",
      modelSelection,
      runtimeMode: "auto",
      initialMessage: { messageId: "id-2", text: "Fix the flaky test", attachments: [] },
    });

    client.close();
  });
});

describe("run controls", () => {
  test("a model switch during a run is busy, not an error", async () => {
    const { t3, client } = setup();

    t3.server.replay(recordFailure(DISPATCH, selectionBusyError));
    t3.server.replay(recordSuccess(DISPATCH, { sequence: 40 }));

    const input = { threadId: FIXTURE_IDS.thread, modelSelection };

    expect(await client.setModelSelection(input)).toEqual({ kind: "busy" });
    expect(await client.setModelSelection(input)).toEqual({ kind: "switched", sequence: 40 });
    client.close();
  });

  test("interrupt and approval responses use the run and request ids", async () => {
    const { t3, client, lastRequest } = setup();

    t3.server.replay(recordSuccess(DISPATCH, { sequence: 41 }));
    t3.server.replay(recordSuccess(DISPATCH, { sequence: 42 }));

    await client.interruptRun({ threadId: FIXTURE_IDS.thread, runId: FIXTURE_IDS.run });

    expect(lastRequest()?.payload).toEqual({
      type: "run.interrupt",
      commandId: "id-1",
      threadId: FIXTURE_IDS.thread,
      runId: FIXTURE_IDS.run,
    });

    await client.respondToRequest({
      threadId: FIXTURE_IDS.thread,
      requestId: FIXTURE_IDS.request,
      decision: "accept",
    });

    expect(lastRequest()?.payload).toMatchObject({
      type: "runtime-request.respond",
      requestId: FIXTURE_IDS.request,
      decision: "accept",
    });

    client.close();
  });
});
