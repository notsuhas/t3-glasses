import AVFoundation

public final class PcmHost: @unchecked Sendable {
  public static let shared = PcmHost()

  public static let sampleRate: Double = 16000

  private struct Entry {
    let consumer: any PcmConsumer

    var enabled: Bool
  }

  private let lock = NSLock()

  private var entries: [String: Entry] = [:]

  public func register(_ consumer: any PcmConsumer, enabled: Bool = true) {
    lock.withLock { entries[consumer.pluginId] = Entry(consumer: consumer, enabled: enabled) }
  }

  // Identity check: a reloaded module may already have registered a fresh consumer under this id.
  public func unregister(_ consumer: any PcmConsumer) {
    lock.withLock {
      if entries[consumer.pluginId]?.consumer === consumer { entries[consumer.pluginId] = nil }
    }
  }

  public func emit(pluginId: String, name: String, body: [String: Any]) {
    AudioEmitter.shared.emit(AudioEvent.pluginEvent, ["pluginId": pluginId, "name": name, "body": body])
  }

  func setEnabled(_ pluginId: String, _ enabled: Bool) throws {
    try lock.withLock {
      guard entries[pluginId] != nil else { throw AudioError.invalid("Unknown PCM plugin \(pluginId).") }

      entries[pluginId]?.enabled = enabled
    }
  }

  func plugins() -> [[String: Any?]] {
    lock.withLock {
      entries.values.map { ["pluginId": $0.consumer.pluginId, "enabled": $0.enabled] }
    }
  }

  func deliver(_ frame: PcmFrame) {
    for consumer in active() {
      consumer.consume(frame)
    }
  }

  func captureStopped() {
    for consumer in active() {
      consumer.captureDidStop()
    }
  }

  private func active() -> [any PcmConsumer] {
    lock.withLock { entries.values.filter(\.enabled).map(\.consumer) }
  }
}
