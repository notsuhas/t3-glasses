import AppIntents

struct CancelRunIntent: AppIntent {
  static let title: LocalizedStringResource = "Cancel Last Run"

  static let description = IntentDescription("Cancel the most recent agent run.")

  static let supportedModes: IntentModes = .background

  func perform() async throws -> some IntentResult {
    try await deliver(.cancel, foregroundIfNeeded: false)
  }
}
