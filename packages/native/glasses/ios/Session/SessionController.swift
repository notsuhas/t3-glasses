import MWDATCore

@MainActor
final class SessionController {
  static let shared = SessionController()

  private var session: DeviceSession?

  private var tokens: [any AnyListenerToken] = []

  private var lastState: DeviceSessionState = .idle

  func start(deviceId: String?) throws {
    try RegistrationController.shared.requireConfigured()

    if let session, session.state != .stopped { return }

    let selector: any DeviceSelector = deviceId.map { SpecificDeviceSelector(device: $0) }
      ?? AutoDeviceSelector(wearables: Wearables.shared)
    let session = try Wearables.shared.createSession(deviceSelector: selector)

    observe(session)
    self.session = session

    try session.start()
  }

  func stop() {
    session?.stop()
  }

  func pause() {
    session?.pause()
  }

  func resume() {
    session?.resume()
  }

  func state() -> String {
    SessionNames.state(session?.state ?? .idle)
  }

  func require() throws -> DeviceSession {
    guard let session, session.state == .started else { throw GlassesError.noSession }

    return session
  }

  private func observe(_ session: DeviceSession) {
    cancelTokens(tokens)
    lastState = .idle

    tokens = [
      session.statePublisher.listen { state in
        Task { @MainActor in SessionController.shared.changed(state) }
      },
      session.errorPublisher.listen { error in
        Task { @MainActor in
          GlassesEmitter.shared.emit(GlassesEvent.sessionError, [
            "code": SessionNames.error(error),
            "message": error.description,
          ])
        }
      },
    ]
  }

  private func changed(_ state: DeviceSessionState) {
    let previous = lastState

    lastState = state
    GlassesEmitter.shared.emit(GlassesEvent.sessionState, ["state": SessionNames.state(state)])

    // Known DAT issue: beta capabilities do not survive a pause and resume.
    if previous == .paused, state == .started {
      InputsController.shared.reattach(reason: "resumed")
      SpeechController.shared.reattach()
    }

    if state == .stopped {
      teardown()
    }
  }

  private func teardown() {
    InputsController.shared.reset()
    SpeechController.shared.reset()
    CameraController.shared.reset()
    cancelTokens(tokens)
    tokens = []
    session = nil
  }
}
