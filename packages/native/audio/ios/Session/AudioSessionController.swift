import AVFoundation

// The only code in Jarvis that configures AVAudioSession.
@MainActor
final class AudioSessionController {
  static let shared = AudioSessionController()

  private let session = AVAudioSession.sharedInstance()

  private var capture: MicSource?

  private var ducking = false

  func requestPermission() async -> Bool {
    await AVAudioApplication.requestRecordPermission()
  }

  var hasPermission: Bool {
    AVAudioApplication.shared.recordPermission == .granted
  }

  func setCapture(_ source: MicSource?) throws {
    capture = source

    try apply()
  }

  func setDucking(_ enabled: Bool) throws {
    guard ducking != enabled else { return }

    ducking = enabled

    if !enabled, capture == nil {
      deactivate()

      return
    }

    try apply()
  }

  func reapply() throws {
    try apply()
  }

  func deactivate() {
    guard capture == nil, !ducking else { return }

    try? session.setActive(false, options: .notifyOthersOnDeactivation)
  }

  func route() -> [String: Any?] {
    RouteNames.route(session.currentRoute)
  }

  private func apply() throws {
    let (category, options) = SessionPolicy.category(capture: capture, ducking: ducking)

    try session.setCategory(category, mode: .default, options: options)
    try session.setActive(true)

    guard let capture else { return }

    if let input = SessionPolicy.preferredInput(for: capture, in: session) {
      try session.setPreferredInput(input)
    } else if capture == .glasses {
      throw AudioError.noGlassesInput
    }
  }
}
