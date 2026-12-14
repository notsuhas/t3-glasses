import Foundation

typealias TriggerSend = ([String: Any]) -> Void

// App Intents deliver here from any thread; events wait until JS listens.
public final class TriggerInbox: @unchecked Sendable {
  public static let shared = TriggerInbox()

  private static let maxPending = 8

  private let lock = NSLock()

  private var send: TriggerSend?

  private var owner: ObjectIdentifier?

  private var pending: [[String: Any]] = []

  private var backgroundReady = false

  public var canRunInBackground: Bool {
    lock.withLock { send != nil && backgroundReady }
  }

  public func deliver(_ kind: TriggerKind) {
    let trigger: [String: Any] = [
      "kind": kind.rawValue,
      "atMs": (Date().timeIntervalSince1970 * 1000).rounded(),
    ]

    let target = lock.withLock { () -> TriggerSend? in
      if let send { return send }

      pending = Array((pending + [trigger]).suffix(Self.maxPending))

      return nil
    }

    target?(trigger)
  }

  func attach(_ owner: ObjectIdentifier, _ send: @escaping TriggerSend) {
    lock.withLock {
      self.owner = owner
      self.send = send
    }
  }

  // False for a stale module, so a reload can't silence the new one.
  @discardableResult
  func detach(_ owner: ObjectIdentifier) -> Bool {
    lock.withLock {
      guard self.owner == owner else { return false }

      self.owner = nil
      send = nil

      return true
    }
  }

  func drain() -> [[String: Any]] {
    lock.withLock {
      let drained = pending

      pending = []

      return drained
    }
  }

  func setBackgroundReady(_ ready: Bool) {
    lock.withLock { backgroundReady = ready }
  }
}
