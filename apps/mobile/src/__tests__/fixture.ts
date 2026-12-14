import type { TThreadRow, TServerConfig } from "@repo/t3-client";

const updatedAt = "2026-04-01T10:10:00.000Z";

export const row: TThreadRow = {
  id: "login",
  projectId: "project",
  title: "Release notes",
  runtimeMode: "auto",
  status: "waiting",
  modelSelection: { instanceId: "writer", model: "premium" },
  activeRunId: "r1",
  latestRunId: "r1",
  latestRunCompletedAt: null,
  latestVisibleMessage: { id: "m1", role: "assistant", text: "Waiting on files", updatedAt },
  pendingRuntimeRequest: { id: "req", kind: "file-access", createdAt: updatedAt },
  latestUserMessageAt: updatedAt,
  archivedAt: null,
  updatedAt,
};

export const shell = {
  projects: [{ id: "project", title: "Docs", defaultModelSelection: null }],
  threads: [row],
};

export const config: TServerConfig = {
  environment: { environmentId: "env", label: "Development", serverVersion: "1.2.3" },
  providers: [
    {
      instanceId: "writer",
      driver: "writer",
      displayName: "Writing agent",
      enabled: true,
      installed: true,
      status: "ready",
      supportedRuntimeModes: ["approval-required", "full-access"],
      models: [{ slug: "premium", name: "Pro" }],
    },
  ],
};
