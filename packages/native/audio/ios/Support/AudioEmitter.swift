import Foundation

typealias AudioSend = (String, [String: Any?]) -> Void

// Thread-safe: the capture tap and plugins emit from audio threads.
final class AudioEmitter: @unchecked Sendable {
  static let shared = AudioEmitter()

  private let lock = NSLock()

  private var send: AudioSend?

  func attach(_ send: @escaping AudioSend) {
    lock.withLock { self.send = send }
  }

  func detach() {
    lock.withLock { send = nil }
  }

  func emit(_ name: String, _ body: [String: Any?]) {
    let send = lock.withLock { self.send }

    send?(name, body)
  }
}
