import Foundation

// Emits one RMS level per 20 ms window for the orb and the HFP silence check.
final class LevelMeter: @unchecked Sendable {
  private static let windowFrames = 320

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
      frames += 1

      if frames == Self.windowFrames {
        emit()
      }
    }
  }

  private func emit() {
    let rms = (sumOfSquares / Double(frames)).squareRoot()

    sumOfSquares = 0
    frames = 0
    AudioEmitter.shared.emit(AudioEvent.captureLevel, ["rms": rms, "source": source])
  }
}
