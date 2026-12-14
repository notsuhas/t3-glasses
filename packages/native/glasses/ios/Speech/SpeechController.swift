import MWDATCore
import MWDATSpeech

@MainActor
final class SpeechController {
  static let shared = SpeechController()

  private var speech: Speech?

  private var wanted = false

  private var tokens: [any AnyListenerToken] = []

  func start() throws {
    wanted = true

    if let speech {
      speech.start()

      return
    }

    try attach()
  }

  func stop() {
    wanted = false
    speech?.stop()
  }

  func reattach() {
    guard wanted else { return }

    do {
      try detach()
      try attach()
    } catch {
      GlassesEmitter.shared.capabilityError("speech", error)
    }
  }

  func reset() {
    wanted = false
    speech = nil
    cancelTokens(tokens)
    tokens = []
  }

  private func attach() throws {
    let session = try SessionController.shared.require()

    guard let speech = try session.addSpeech() else { throw GlassesError.unavailable("speech") }

    self.speech = speech

    tokens = [
      speech.statePublisher.listen { state in
        Task { @MainActor in
          GlassesEmitter.shared.emit(GlassesEvent.speechState, ["state": SpeechController.name(state)])
        }
      },
      speech.transcriptionPublisher.listen { result in
        Task { @MainActor in
          GlassesEmitter.shared.emit(GlassesEvent.transcription, [
            "text": result.text,
            "isFinal": result.isFinal,
            "confidence": Double(result.confidence),
          ])
        }
      },
      speech.errorPublisher.listen { error in
        Task { @MainActor in GlassesEmitter.shared.capabilityError("speech", error) }
      },
    ]

    speech.start()
  }

  private func detach() throws {
    cancelTokens(tokens)
    tokens = []

    guard speech != nil else { return }

    speech = nil

    try SessionController.shared.require().removeSpeech()
  }

  private static func name(_ state: SpeechState) -> String {
    switch state {
    case .starting: "starting"
    case .started: "started"
    case .stopping: "stopping"
    case .stopped: "stopped"
    }
  }
}
