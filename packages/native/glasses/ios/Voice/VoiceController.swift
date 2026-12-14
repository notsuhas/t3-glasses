import Foundation
import MWDATCore

@MainActor
final class VoiceController {
  static let shared = VoiceController()

  private var stream: VoiceInvocationsStream?

  private var tokens: [any AnyListenerToken] = []

  private var handles: [String: any ResponseHandle] = [:]

  private var invocations: [String: [String: Any?]] = [:]

  func start(deviceId: String) throws {
    try RegistrationController.shared.requireConfigured()

    guard stream == nil else { return }

    let stream = try VoiceInvocationsStream(wearables: Wearables.shared)

    tokens = [
      stream.invocationsPublisher.listen { invocation in
        guard let launch = invocation as? LaunchApp else { return }

        Task { @MainActor in VoiceController.shared.received(launch) }
      },
      stream.errorPublisher.listen { error in
        Task { @MainActor in GlassesEmitter.shared.capabilityError("voice", error) }
      },
    ]

    do {
      try stream.start(deviceIdentifier: deviceId)
      self.stream = stream
    } catch {
      stream.stop()
      cancelTokens(tokens)
      tokens = []

      throw error
    }
  }

  func stop() async {
    let unanswered = Array(handles.values)

    handles.removeAll()
    invocations.removeAll()
    cancelTokens(tokens)
    tokens = []
    stream?.stop()
    stream = nil

    for handle in unanswered {
      _ = await handle.sendFailure(actionOutput: nil)
    }
  }

  // Meta AI waits for exactly one answer per invocation.
  func respond(_ id: String, success: Bool, output: String?) async throws -> Bool {
    guard let handle = handles.removeValue(forKey: id) else {
      throw GlassesError.invalid("Unknown or already answered voice invocation.")
    }

    invocations[id] = nil

    if success {
      return await handle.sendSuccess(actionOutput: output)
    }

    return await handle.sendFailure(actionOutput: output)
  }

  func pending() -> [[String: Any?]] {
    Array(invocations.values)
  }

  private func received(_ launch: LaunchApp) {
    let id = UUID().uuidString
    let body: [String: Any?] = ["invocationId": id, "deviceId": launch.deviceIdentifier]

    handles[id] = launch.responseHandle
    invocations[id] = body
    GlassesEmitter.shared.emit(GlassesEvent.voiceInvocation, body)
  }
}
