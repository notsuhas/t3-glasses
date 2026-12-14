import { BRAND } from "@repo/core/brand";

import type { IProvider, ISelection } from "../../features/picker/model.ts";
import type { IProfile } from "../../features/settings/model.ts";
import type { IThread } from "../../features/thread/model.ts";

export const user = "Alex";

export const server = {
  name: "Mac mini",
  url: "https://mini.example.local:3773",
  version: "0.9.8",
  latency: "24 ms",
  expires: "Jan 14, 2027",
  issued: "Dec 14, 2026",
};

export const glasses = {
  owner: user,
  battery: "82%",
  caseBattery: "96%",
  trigger: "9:40",
};

const modes = ["approvalRequired", "autoAcceptEdits", "auto"];

export const providers: IProvider[] = [
  {
    name: "Claude Code",
    modes,
    models: [
      ["Opus", "forChangesAcrossSeveralFiles", "higherCost"],
      ["Sonnet", "forEverydayCodingTasks", "balanced"],
      ["Haiku", "forSmallEditsAndQuickAnswers", "fast"],
    ],
  },
  {
    name: "Codex",
    modes,
    models: [
      ["GPT-5.4", "forComplexCodingTasks", "balanced"],
      ["GPT-5.4 mini", "forQuickEdits", "fast"],
    ],
  },
  {
    name: "OpenCode",
    modes: modes.slice(0, 2),
    models: [
      ["Sonnet", "forEverydayCodingTasks", "balanced"],
      ["Opus", "forComplexChanges", "higherCost"],
    ],
  },
];

export const defaultAgent: ISelection = {
  provider: "Claude Code",
  model: "Opus",
  effort: "medium",
};

export const direct: ISelection = {
  provider: "directModel",
  model: "GPT-5.4 mini",
  effort: "low",
};

const codex = { provider: "Codex", model: "GPT-5.4", effort: "high" };

export const profiles: IProfile[] = [
  { name: "Fast", values: { ...direct, voice: "samantha" } },
  { name: "Deep", values: { ...defaultAgent, voice: "ava" } },
  { name: "On the train", values: { ...codex, engine: "whisperOnDevice", mic: "phone" } },
];

export const initialReply = "On it. I’ll let you know when it’s done.";

export const loginChanges =
  "• Replaced the 500 ms delay with a check for the home screen.\n• Reset the mock session before each test.";

export function completedReply(project: string) {
  return "Finished the request in " + project + ".";
}

export const loginResult =
  "Fixed the flaky login test. It passed 20 times in a row. I changed two files in mobile-app.";

export const threads: IThread[] = [
  {
    ...defaultAgent,
    id: "login",
    title: "Fix the login test",
    short: "Login test",
    project: "mobile-app",
    duration: "2m 14s",
    group: "today",
    time: "9:39 AM",
    status: "running",
    prompt: "Fix the flaky login test in mobile-app.",
    summary:
      "I reproduced the failure on the third run. I’ll wait for the session to load before checking the home screen.",
    snippet: "The login test fails when the session takes longer than 500 ms to load.",
  },
  {
    ...codex,
    id: "cache",
    title: "Review cache keys",
    short: "Cache keys",
    project: "api",
    duration: "46s",
    group: "today",
    time: "9:38 AM",
    status: "running",
    prompt: "Compare the two cache clients.",
    summary: "I’m comparing the two cache clients.",
  },
  {
    ...defaultAgent,
    id: "look",
    title: "Read this stack trace",
    project: BRAND.name,
    duration: "4s",
    group: "today",
    time: "8:52 AM",
    status: "done",
    prompt: "Look at this. Why did it crash?",
    summary:
      "LoginScreen.tsx reads the user ID before the session loads. Wait for the session before rendering the profile.",
    attachment: true,
  },
  {
    ...codex,
    id: "redirect",
    title: "Login redirect loop",
    project: "web",
    duration: "8m",
    group: "yesterday",
    time: "Yesterday",
    status: "done",
    prompt: "Why is the callback running twice?",
    summary: "After login, Safari redirects to /auth twice. Check the callback URL.",
  },
  {
    provider: "OpenCode",
    model: "Sonnet",
    effort: "medium",
    id: "build",
    title: "Clean build folder",
    project: "mobile-app",
    duration: "1m 03s",
    group: "yesterday",
    time: "Yesterday",
    status: "needsApproval",
    prompt: "Clear the old build and try again.",
    summary: "OpenCode wants to remove the generated build folder in mobile-app.",
  },
  {
    ...defaultAgent,
    id: "sync",
    title: "Audit offline sync",
    project: "api",
    duration: "1m",
    group: "earlier",
    time: "Dec 9",
    status: "done",
    prompt: "Check token expiry.",
    summary: "Refresh tokens expire 30 days after the last login.",
  },
  {
    ...defaultAgent,
    id: "phrase",
    title: "Add a wake phrase",
    project: BRAND.name,
    duration: "2m",
    group: "earlier",
    time: "Dec 7",
    status: "done",
    prompt: "Add a new trigger.",
    summary: "Change your wake phrase in Assistant settings.",
  },
];

export const events: [string, string, string, string][] = [
  ["09:41:07.210", "run.progress", "login.e2e.ts · Passed 8 of 20", "t3"],
  ["09:41:04.347", "tool.started", "Run login.e2e.ts", "t3"],
  ["09:41:02.116", "agent.message", "I reproduced the failure on the third run.", "t3"],
  ["09:40:58.050", "speech.finished", "Ava · 1.8s", "speech"],
  ["09:40:55.210", "run.started", "Claude Code · mobile-app", "t3"],
  ["09:40:54.825", "speech.final", "Fix the flaky login test in mobile-app.", "speech"],
  ["09:40:52.130", "wake.detected", "wakePhrase", "glasses"],
];
