import AppIntents

struct LookIntent: AppIntent {
  static let title: LocalizedStringResource = "Look"

  static let description = IntentDescription("Listen for a request and take a look through the glasses.")

  static let supportedModes: IntentModes = [.background, .foreground(.dynamic)]

  func perform() async throws -> some IntentResult {
    try await deliver(.look, foregroundIfNeeded: true)
  }
}
