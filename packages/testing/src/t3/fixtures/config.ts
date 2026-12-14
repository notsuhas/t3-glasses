import { FIXTURE_IDS } from "./records.ts";

// A trimmed ServerConfig from server.getConfig; keeps fields Jarvis ignores to prove tolerance.
export const serverConfigValue = {
  environment: {
    environmentId: "env-1",
    label: "Home server",
    platform: { os: "linux", arch: "x64" },
    serverVersion: "0.1.17-nightly",
    orchestrationProtocolVersion: 2,
    capabilities: { repositoryIdentity: true },
  },
  auth: { policy: "remote-reachable", bootstrapMethods: [], sessionMethods: [] },
  cwd: "/srv/projects",
  keybindingsConfigPath: "/srv/.t3/keybindings.json",
  keybindings: [],
  issues: [],
  providers: [
    {
      instanceId: FIXTURE_IDS.provider,
      driver: "codex",
      displayName: "Codex",
      supportedRuntimeModes: ["approval-required", "auto", "full-access", "future-mode"],
      enabled: true,
      installed: true,
      version: "1.2.0",
      status: "ready",
      auth: { status: "authenticated" },
      checkedAt: "2026-12-14T09:00:00.000Z",
      models: [
        {
          slug: FIXTURE_IDS.model,
          name: "GPT-5.5",
          isCustom: false,
          isDefault: true,
          capabilities: null,
        },
        { slug: 42, name: "malformed model dropped by the tolerant array" },
      ],
      slashCommands: [],
      skills: [],
    },
    {
      instanceId: "claude",
      driver: "claudeAgent",
      enabled: true,
      installed: true,
      version: null,
      status: "brand-new-status",
      auth: { status: "unknown" },
      checkedAt: "2026-12-14T09:00:00.000Z",
      models: [],
    },
  ],
  availableEditors: [],
  observability: {
    logsDirectoryPath: "/srv/.t3/logs",
    localTracingEnabled: false,
    otlpTracesEnabled: false,
  },
  settings: {},
};
