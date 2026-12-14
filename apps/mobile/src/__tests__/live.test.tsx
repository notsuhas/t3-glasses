import "./platform.ts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "bun:test";
import type { ReactNode, ContextType } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { config, row, shell } from "./fixture.ts";

const { Approval } = await import("../features/approvals/sheet/Approval.tsx");
const { Sidebar } = await import("../features/drawer/Sidebar.tsx");
const { Home } = await import("../features/home/Home.tsx");
const { Picker } = await import("../features/picker/Picker.tsx");
const { Effort } = await import("../features/picker/Effort.tsx");
const { Tasks } = await import("../features/tasks/Tasks.tsx");
const { Thread } = await import("../features/thread/Thread.tsx");
const { Search } = await import("../features/search/Search.tsx");
const { Provider } = await import("../state/t3/Provider.tsx");
const { Context } = await import("../state/t3/context.ts");

const { Voice } = await import("../features/voice/Voice.tsx");
const { Actions } = await import("../features/thread/actions/Actions.tsx");
const { Cancel } = await import("../features/tasks/Cancel.tsx");
const { Settings } = await import("../features/settings/Settings.tsx");
const { Profile } = await import("../features/settings/assistant/Profile.tsx");
const { Events } = await import("../features/settings/system/events/Events.tsx");
const { Add } = await import("../features/settings/connection/Add.tsx");
const { Realtime } = await import("../features/settings/speech/Realtime.tsx");
const { Glasses } = await import("../features/glasses/Glasses.tsx");
const { Setup } = await import("../features/onboarding/Setup.tsx");
const { Choose } = await import("../features/search/choose/Choose.tsx");

function render(children: ReactNode, threads = [row]) {
  const cache = new QueryClient();

  const value: ContextType<typeof Context> = {
    config,
    scope: "live",
    shell: { ...shell, threads },
    refresh: () => {},
    status: "connected",
  };

  cache.setQueryData(["live", "thread", row.id], {
    messages: [{ id: "answer", role: "assistant", text: "Actual answer" }],
  });

  return renderToStaticMarkup(
    <QueryClientProvider client={cache}>
      <Context.Provider value={value}>{children}</Context.Provider>
    </QueryClientProvider>,
  );
}

test("live thread and approval sharing a demo id never render the sample command", () => {
  const content = render(
    <>
      <Thread />
      <Approval />
    </>,
  );

  expect(content).toContain("Actual answer");
  expect(content).toContain("file-access in Docs");
  expect(content).not.toContain("rm -rf");

  expect(
    render(<Approval />, [
      {
        ...row,
        pendingRuntimeRequest: { id: "other", kind: "unexpected", createdAt: row.updatedAt },
      },
    ]),
  ).not.toContain("unexpected");

  expect(render(<Approval />, [{ ...row, pendingRuntimeRequest: null }])).not.toContain(
    "file-access",
  );
});

test("the shell feeds the sidebar, tasks and search without demo rows", () => {
  for (const page of [
    <Choose key="choose" />,
    <Sidebar key="sidebar" />,
    <Tasks key="tasks" />,
    <Search key="search" />,
  ]) {
    const content = render(page);

    expect(content).toContain(row.title);
    expect(content).not.toContain("Fix the login test");
  }

  expect(render(<Home />)).not.toContain("Alex");
});

test("the live picker shows only advertised models and omits simulated effort", () => {
  const content = render(
    <>
      <Picker />
      <Effort />
    </>,
  );

  expect(content).toContain("Writing agent");
  expect(content).toContain("premium");
  expect(content).not.toContain("Opus");
  expect(content).not.toContain("·  effort");
  expect(content).not.toContain("Spend more time");
});

test("pending and running shells expose different actions for the same thread", () => {
  const running = { ...row, pendingRuntimeRequest: null, status: "running" } satisfies typeof row;

  expect(render(<Actions />)).toContain("Approvals");
  expect(render(<Actions />, [running])).not.toContain("Approvals");
  expect(render(<Cancel />, [running])).toContain(row.title);
});

test("unpaired setup offers credentials, never a sample connection", () => {
  expect(render(<Setup />)).toContain("Send coding tasks by voice");
  expect(render(<Add />)).toContain("Paste pairing link");

  expect(
    renderToStaticMarkup(
      <Provider>
        <Settings />
      </Provider>,
    ),
  ).toContain("Disconnected");

  expect(render(<Profile />)).toContain("premium");
  expect(render(<Realtime />)).toContain("OpenAI");
});

test("real device pages do not show simulated hardware, prompts or diagnostics", () => {
  const content = render(
    <>
      <Events />
      <Glasses />
      <Voice />
    </>,
  );

  expect(content).toContain("Waiting on files");
  expect(content).not.toMatch(/82%|login.e2e|Alex|flaky login/u);
});
