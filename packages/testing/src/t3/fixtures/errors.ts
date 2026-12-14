// OrchestrationV2DispatchCommandError wrapping OrchestratorProviderSelectionBusyError, as ws.ts encodes it.
export const selectionBusyError = {
  _tag: "OrchestrationV2DispatchCommandError",
  commandId: "command-1",
  commandType: "thread.model-selection.set",
  message:
    "Thread thread-1 has an active turn. Wait for it to finish, then retry the provider selection change.",
  detail:
    "Thread thread-1 has an active turn. Wait for it to finish, then retry the provider selection change.",
  cause: {
    name: "OrchestratorProviderSelectionBusyError",
    message:
      "Thread thread-1 has an active turn. Wait for it to finish, then retry the provider selection change.",
  },
};

export const dispatchRejectedError = {
  _tag: "OrchestrationV2DispatchCommandError",
  commandId: "command-1",
  commandType: "message.dispatch",
  message: "Failed to dispatch orchestration V2 command",
};

export const authorizationError = {
  _tag: "EnvironmentAuthorizationError",
  message: "This session lacks orchestration:operate.",
  requiredScope: "orchestration:operate",
};
