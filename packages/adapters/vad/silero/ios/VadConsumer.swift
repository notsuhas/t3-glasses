import Foundation
import NativeAudio

// Every field is confined to `queue`; the capture thread only copies samples in.
final class VadConsumer: PcmConsumer, @unchecked Sendable {
  static let id = "silero-vad"

  let pluginId = VadConsumer.id

  private let queue = DispatchQueue(label: "silero-vad")

  private var model: SileroModel?

  private var gate: SpeechGate?

  private var pending: [Float] = []

  func load(_ gate: SpeechGate, model makeModel: () throws -> SileroModel) throws {
    try queue.sync {
      model = try model ?? makeModel()
      model?.reset()
      self.gate = gate
      pending = []
    }
  }

  func unload() {
    queue.sync {
      gate = nil
      pending = []
    }
  }

  func consume(_ frame: PcmFrame) {
    let samples = frame.samples.map { Float($0) / Float(Int16.max) }

    queue.async { self.process(samples) }
  }

  // A stopped capture ends any utterance in progress.
  func captureDidStop() {
    queue.async {
      if self.gate?.speaking == true {
        self.emit("speechEnd")
      }

      self.gate?.reset()
      self.model?.reset()
      self.pending = []
    }
  }

  private func process(_ samples: [Float]) {
    guard let model, gate != nil else { return }

    pending.append(contentsOf: samples)

    while pending.count >= SileroModel.chunkSamples {
      let chunk = Array(pending.prefix(SileroModel.chunkSamples))

      pending.removeFirst(SileroModel.chunkSamples)

      do {
        let edge = try gate?.update(model.probability(chunk))

        if let edge {
          emit(edge == .start ? "speechStart" : "speechEnd")
        }
      } catch {
        gate = nil
        emit("failed")

        return
      }
    }
  }

  private func emit(_ name: String) {
    PcmHost.shared.emit(pluginId: pluginId, name: name, body: [:])
  }
}
