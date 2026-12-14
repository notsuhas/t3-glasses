import AppIntents

struct TalkIntent: AppIntent {
  static let title: LocalizedStringResource = "Talk"

  static let description = IntentDescription("Start listening for a request.")

  static let supportedModes: IntentModes = [.background, .foreground(.dynamic)]

  func perform() async throws -> some IntentResult {
    try await deliver(.talk, foregroundIfNeeded: true)
  }
}
