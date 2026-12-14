import AppIntents

struct StopSpeakingIntent: AppIntent {
  static let title: LocalizedStringResource = "Stop Speaking"

  static let description = IntentDescription("Stop the current spoken answer.")

  static let supportedModes: IntentModes = .background

  func perform() async throws -> some IntentResult {
    try await deliver(.stop, foregroundIfNeeded: false)
  }
}
