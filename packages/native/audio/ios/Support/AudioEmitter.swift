import Foundation

typealias AudioSend = (String, [String: Any?]) -> Void

// Thread-safe: the capture tap and plugins emit from audio threads.
final class AudioEmitter: @unchecked Sendable {
  static let shared = AudioEmitter()

  private let lock = NSLock()

  private var send: AudioSend?

  private var owner: ObjectIdentifier?

  func attach(_ owner: ObjectIdentifier, _ send: @escaping AudioSend) {
    lock.withLock {
      self.owner = owner
      self.send = send
    }
  }

  // False when a newer module already took over, so the caller must not tear down shared state.
  func detach(_ owner: ObjectIdentifier) -> Bool {
    lock.withLock {
      guard self.owner == owner else { return false }

      self.owner = nil
      send = nil

      return true
    }
  }

  func emit(_ name: String, _ body: [String: Any?]) {
    let send = lock.withLock { self.send }

    send?(name, body)
  }
}
