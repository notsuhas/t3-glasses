import Foundation

typealias GlassesSend = (String, [String: Any?]) -> Void

@MainActor
final class GlassesEmitter {
  static let shared = GlassesEmitter()

  private var send: GlassesSend?

  func attach(_ send: @escaping GlassesSend) {
    self.send = send
  }

  func detach() {
    send = nil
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
