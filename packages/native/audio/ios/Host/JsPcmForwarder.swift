import Foundation

// Streams captured PCM to JS as base64 in ~100 ms batches when enabled.
final class JsPcmForwarder: PcmConsumer, @unchecked Sendable {
  static let id = "js"

  private static let batchFrames = 1600

  let pluginId = JsPcmForwarder.id

  private var pending = Data()

  private var frames = 0

  private var sequence = 0

  func consume(_ frame: PcmFrame) {
    let samples = frame.samples

    guard let base = samples.baseAddress else { return }

    pending.append(UnsafeBufferPointer(start: base, count: samples.count))
    frames += samples.count

    guard frames >= Self.batchFrames else { return }

    flush()
  }

  func captureDidStop() {
    if frames > 0 {
      flush()
    }

    sequence = 0
  }

  private func flush() {
    AudioEmitter.shared.emit(AudioEvent.pcm, [
      "pcmBase64": pending.base64EncodedString(),
      "sampleRate": PcmHost.sampleRate,
      "frames": frames,
      "sequence": sequence,
    ])

    pending.removeAll(keepingCapacity: true)
    frames = 0
    sequence += 1
  }
}
