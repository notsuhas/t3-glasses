import type { TProject, TShellItem, TThreadRow } from "@repo/t3-client";

export interface IShell {
  projects: TProject[];
  threads: TThreadRow[];
}

export const empty: IShell = { projects: [], threads: [] };

export function reduceShell(state: IShell, item: TShellItem): IShell {
  switch (item.kind) {
    case "snapshot":
      return { projects: item.snapshot.projects, threads: item.snapshot.threads };
    case "project.updated":
      return {
        ...state,
        projects: [item.project, ...state.projects.filter((row) => row.id !== item.project.id)],
      };
    case "project.removed":
      return {
        projects: state.projects.filter((row) => row.id !== item.projectId),
        threads: state.threads.filter((row) => row.projectId !== item.projectId),
      };
    case "thread.removed":
      return item.location === "active"
        ? { ...state, threads: state.threads.filter((row) => row.id !== item.threadId) }
        : state;
    case "thread.updated": {
      if (item.location === "unknown") return state;

      const rest = state.threads.filter((row) => row.id !== item.thread.id);

      return { ...state, threads: item.location === "active" ? [item.thread, ...rest] : rest };
    }
    case "ignored":
    case "synchronized":
      return state;
    default:
      return item satisfies never;
  }
}
