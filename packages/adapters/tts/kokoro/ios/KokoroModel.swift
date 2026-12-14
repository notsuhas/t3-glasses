import Foundation
import onnxruntime_objc

// Kokoro-82M: padded phoneme ids, one 256-wide style row and a speed in; 24 kHz Float32 out.
final class KokoroModel {
  static let sampleRate = 24000.0

  let uri: String

  private let session: ORTSession

  init(uri: String) throws {
    guard let path = URL(string: uri)?.path(percentEncoded: false)
    else { throw ModelError("Invalid model location.") }

    self.uri = uri
    session = try ORTSession(env: ORTEnv(loggingLevel: .warning), modelPath: path, sessionOptions: nil)
  }

  func waveform(ids: [Int64], style: [Float], speed: Float) throws -> [Float] {
    let outputs = try session.run(
      withInputs: [
        "input_ids": .int64s(ids, shape: [1, ids.count]),
        "style": .floats(style, shape: [1, style.count]),
        "speed": .floats([speed], shape: [1]),
      ],
      outputNames: ["waveform"],
      runOptions: nil
    )

    guard let waveform = outputs["waveform"] else { throw ModelError("Kokoro returned no audio.") }

    return try waveform.floats()
  }
}
