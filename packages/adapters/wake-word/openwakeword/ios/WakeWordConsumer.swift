import Foundation
import NativeAudio

// Every field is confined to `queue`; the capture thread only copies samples in.
final class WakeWordConsumer: PcmConsumer, @unchecked Sendable {
  static let id = "openwakeword"

  let pluginId = WakeWordConsumer.id

  private let queue = DispatchQueue(label: "openwakeword")

  private var pipeline: WakeWordPipeline?

  private var pending: [Float] = []

  private var threshold: Float = 0.5

  private var refractory = 0

  private var cooldown = 0

  func load(_ pipeline: WakeWordPipeline, threshold: Float, refractory: Int) {
    queue.sync {
      self.pipeline = pipeline
      self.threshold = threshold
      self.refractory = refractory
      pending = []
      cooldown = 0
    }
  }

  func unload() {
    queue.sync {
      pipeline = nil
      pending = []
    }
  }

  func consume(_ frame: PcmFrame) {
    let samples = frame.samples.map(Float.init)

    queue.async { self.process(samples) }
  }

  func captureDidStop() {
    queue.async {
      self.pending = []
      self.cooldown = 0
      self.pipeline?.reset()
    }
  }

  private func process(_ samples: [Float]) {
    guard let pipeline else { return }

    pending.append(contentsOf: samples)

    while pending.count >= WakeWordPipeline.chunkSamples {
      let chunk = Array(pending.prefix(WakeWordPipeline.chunkSamples))

      pending.removeFirst(WakeWordPipeline.chunkSamples)
      cooldown = max(cooldown - 1, 0)

      do {
        guard let score = try pipeline.score(chunk), score >= threshold, cooldown == 0 else { continue }

        cooldown = refractory
        PcmHost.shared.emit(pluginId: pluginId, name: "detected", body: ["score": Double(score)])
      } catch {
        self.pipeline = nil
        PcmHost.shared.emit(pluginId: pluginId, name: "failed", body: [:])

        return
      }
    }
  }
}
