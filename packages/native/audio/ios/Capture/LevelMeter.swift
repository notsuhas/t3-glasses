import Foundation

// Emits one RMS level per window of samples so JS can run the HFP silence check.
final class LevelMeter: @unchecked Sendable {
  private static let windowFrames = 3200

  private let source: String

  private var sumOfSquares = 0.0

  private var frames = 0

  init(source: String) {
    self.source = source
  }

  func add(_ frame: PcmFrame) {
    for sample in frame.samples {
      let value = Double(sample) / Double(Int16.max)

      sumOfSquares += value * value
    }

    frames += frame.samples.count

    guard frames >= Self.windowFrames else { return }

    let rms = (sumOfSquares / Double(frames)).squareRoot()

    sumOfSquares = 0
    frames = 0
    AudioEmitter.shared.emit(AudioEvent.captureLevel, ["rms": rms, "source": source])
  }
}
