import Foundation
import NativeAudio

final class UtteranceBatcher: PcmConsumer, @unchecked Sendable {
  private static let leadIn = Int(PcmHost.sampleRate * 0.2)

  private static let minVoice = Int(PcmHost.sampleRate * 0.18)

  private static let maxSilence = Int(PcmHost.sampleRate * 0.65)

  private static let maxUtterance = Int(PcmHost.sampleRate * 15)

  private static let speechLevel = 400

  let pluginId: String

  private let lock = NSLock()

  private var lead: [Int16] = []

  private var batch: [Int16] = []

  private var voiced = 0

  private var quiet = 0

  init(pluginId: String) {
    self.pluginId = pluginId
  }

  func consume(_ frame: PcmFrame) {
    let samples = frame.samples

    guard !samples.isEmpty else { return }

    let mean = samples.reduce(0) { $0 + abs(Int($1)) } / samples.count

    lock.withLock {
      if mean >= Self.speechLevel {
        appendVoice(samples)
      } else {
        appendSilence(samples)
      }

      if batch.count >= Self.maxUtterance || quiet >= Self.maxSilence { flush() }
    }
  }

  func captureDidStop() {
    lock.withLock {
      flush()
      lead.removeAll(keepingCapacity: true)
      PcmHost.shared.emit(pluginId: pluginId, name: "end", body: [:])
    }
  }

  private func appendVoice(_ samples: UnsafeBufferPointer<Int16>) {
    if batch.isEmpty {
      batch.append(contentsOf: lead)
      lead.removeAll(keepingCapacity: true)
    }

    batch.append(contentsOf: samples)
    voiced += samples.count
    quiet = 0
  }

  private func appendSilence(_ samples: UnsafeBufferPointer<Int16>) {
    if batch.isEmpty {
      lead.append(contentsOf: samples)

      if lead.count > Self.leadIn { lead.removeFirst(lead.count - Self.leadIn) }
    } else {
      batch.append(contentsOf: samples)
      quiet += samples.count
    }
  }

  private func flush() {
    if voiced >= Self.minVoice {
      let encoded = batch.withUnsafeBytes { Data($0).base64EncodedString() }
      PcmHost.shared.emit(pluginId: pluginId, name: "utterance", body: ["pcm": encoded])
    }

    batch.removeAll(keepingCapacity: true)
    voiced = 0
    quiet = 0
  }
}
