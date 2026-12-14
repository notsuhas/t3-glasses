import Foundation

// openWakeWord's streaming features: 80 ms of audio → 8 mel rows → one embedding → a wake score.
final class WakeWordPipeline {
  static let chunkSamples = 1280

  private static let contextSamples = 480

  private static let melBins = 32

  private static let melWindow = 76

  private static let featureWindow = 16

  private static let featureSize = 96

  private let mel: OnnxModel

  private let embedding: OnnxModel

  private let wake: OnnxModel

  private var raw: [Float] = []

  private var melRows: [Float] = []

  private var features: [[Float]] = []

  init(mel: OnnxModel, embedding: OnnxModel, wake: OnnxModel) {
    self.mel = mel
    self.embedding = embedding
    self.wake = wake

    reset()
  }

  func reset() {
    raw = []
    melRows = [Float](repeating: 1, count: Self.melWindow * Self.melBins)
    features = []
  }

  // Takes one 1280-sample chunk of Int16-scaled floats; scores once 16 embeddings exist.
  func score(_ chunk: [Float]) throws -> Float? {
    raw = Array((raw + chunk).suffix(Self.chunkSamples + Self.contextSamples))

    guard raw.count == Self.chunkSamples + Self.contextSamples else { return nil }

    let spectrogram = try mel.run(raw, shape: [1, raw.count])

    melRows = Array((melRows + spectrogram.map { $0 / 10 + 2 }).suffix(Self.melWindow * Self.melBins))

    let feature = try embedding.run(melRows, shape: [1, Self.melWindow, Self.melBins, 1])

    features = Array((features + [feature]).suffix(Self.featureWindow))

    guard features.count == Self.featureWindow else { return nil }

    return try wake.run(features.flatMap(\.self), shape: [1, Self.featureWindow, Self.featureSize]).first
  }
}
