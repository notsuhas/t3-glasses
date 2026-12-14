import AppIntents
internal import NativeSystem

extension AppIntent {
  // Opens the app only when JS can't act from the background, e.g. after a cold launch.
  func deliver(_ kind: TriggerKind, foregroundIfNeeded: Bool) async throws -> some IntentResult {
    if
      foregroundIfNeeded,
      !TriggerInbox.shared.canRunInBackground,
      systemContext.currentMode.canContinueInForeground
    {
      try await continueInForeground(alwaysConfirm: false)
    }

    TriggerInbox.shared.deliver(kind)

    return .result()
  }
}
