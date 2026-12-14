import Foundation

typealias GlassesSend = (String, [String: Any?]) -> Void

@MainActor
final class GlassesEmitter {
  static let shared = GlassesEmitter()

  private var send: GlassesSend?

  private var owner: ObjectIdentifier?

  func attach(_ owner: ObjectIdentifier, _ send: @escaping GlassesSend) {
    self.owner = owner
    self.send = send
  }

  // False when a newer module already took over, so the caller must not tear down shared state.
  func detach(_ owner: ObjectIdentifier) -> Bool {
    guard self.owner == owner else { return false }

    self.owner = nil
    send = nil

    return true
  }

  func emit(_ name: String, _ body: [String: Any?]) {
    send?(name, body)
  }

  func capabilityError(_ capability: String, _ error: any Error) {
    emit(GlassesEvent.capabilityError, [
      "capability": capability,
      "code": String(describing: error),
      "message": error.localizedDescription,
    ])
  }
}
