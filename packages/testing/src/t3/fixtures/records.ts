export const FIXTURE_IDS = {
  project: "project-home",
  thread: "thread-1",
  run: "run-1",
  userMessage: "message-user-1",
  assistantMessage: "message-assistant-1",
  request: "request-1",
  provider: "codex",
  model: "gpt-5.5",
} as const;

const CREATED = "2026-12-14T10:00:00.000Z";

const UPDATED = "2026-12-14T10:01:00.000Z";

const modelSelection = { instanceId: FIXTURE_IDS.provider, model: FIXTURE_IDS.model };

const lineage = {
  parentThreadId: null,
  relationshipToParent: null,
  rootThreadId: FIXTURE_IDS.thread,
};

// OrchestrationV2AppThread, as carried by thread events and projections.
export const appThread = {
  createdBy: "user",
  creationSource: "mobile",
  id: FIXTURE_IDS.thread,
  projectId: FIXTURE_IDS.project,
  title: "Fix the flaky test",
  providerInstanceId: FIXTURE_IDS.provider,
  modelSelection,
  runtimeMode: "auto",
  interactionMode: "default",
  branch: null,
  worktreePath: null,
  activeProviderThreadId: null,
  lineage,
  forkedFrom: null,
  createdAt: CREATED,
  updatedAt: UPDATED,
  archivedAt: null,
  settledOverride: null,
  settledAt: null,
};

// OrchestrationV2ThreadShell, one row of subscribeShell.
export const threadShell = {
  ...appThread,
  latestRunId: FIXTURE_IDS.run,
  latestRunRequestedAt: CREATED,
  latestRunStartedAt: CREATED,
  latestRunCompletedAt: null,
  activeRunId: FIXTURE_IDS.run,
  activityRunStatus: "running",
  status: "running",
  pendingRuntimeRequest: null,
  latestVisibleMessage: {
    id: FIXTURE_IDS.userMessage,
    role: "user",
    text: "Fix the flaky test",
    updatedAt: CREATED,
  },
  latestUserMessageAt: CREATED,
  hasActionableProposedPlan: false,
  pendingBackgroundTasks: [],
  providerInstanceHistory: [FIXTURE_IDS.provider],
  itemCount: 2,
  visibleItemCount: 2,
  tags: [],
  deletedAt: null,
};

// OrchestrationProjectShell.
export const projectShell = {
  id: FIXTURE_IDS.project,
  title: "Jarvis",
  workspaceRoot: "/srv/projects/home",
  repositoryIdentity: null,
  defaultModelSelection: modelSelection,
  scripts: [],
  createdAt: CREATED,
  updatedAt: UPDATED,
};

// OrchestrationV2Run.
export const runRecord = {
  id: FIXTURE_IDS.run,
  threadId: FIXTURE_IDS.thread,
  ordinal: 1,
  providerInstanceId: FIXTURE_IDS.provider,
  modelSelection,
  providerThreadId: null,
  userMessageId: FIXTURE_IDS.userMessage,
  rootNodeId: null,
  activeAttemptId: null,
  status: "running",
  requestedAt: CREATED,
  startedAt: CREATED,
  completedAt: null,
  checkpointId: null,
  contextHandoffId: null,
};

// OrchestrationV2RuntimeRequest.
export const approvalRequest = {
  id: FIXTURE_IDS.request,
  nodeId: "node-1",
  providerTurnId: null,
  nativeRequestRef: null,
  kind: "command",
  status: "pending",
  responseCapability: { type: "live", providerSessionId: "session-1" },
  createdAt: UPDATED,
  resolvedAt: null,
};

// OrchestrationV2ConversationMessage.
export const assistantMessage = {
  createdBy: "agent",
  creationSource: "provider",
  id: FIXTURE_IDS.assistantMessage,
  threadId: FIXTURE_IDS.thread,
  runId: FIXTURE_IDS.run,
  nodeId: null,
  role: "assistant",
  text: "Fixed it. The test waited on a real clock.",
  attachments: [],
  streaming: false,
  createdAt: UPDATED,
  updatedAt: UPDATED,
};
