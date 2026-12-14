// Adapters (wake word, VAD, STT) implement this in their own pods and register with PcmHost.
public protocol PcmConsumer: AnyObject, Sendable {
  var pluginId: String { get }

  // Runs on the capture thread; hand heavy work to your own queue.
  func consume(_ frame: PcmFrame)

  func captureDidStop()
}

public extension PcmConsumer {
  func captureDidStop() {}
}
