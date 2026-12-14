import Foundation
import onnxruntime_objc

// Silero VAD v5: 512 new samples plus 64 of context, with recurrent state carried between calls.
final class SileroModel {
  static let chunkSamples = 512

  private static let contextSamples = 64

  private static let stateShape = [2, 1, 128]

  private static let sampleRate: Int64 = 16000

  private let session: ORTSession

  private var state: [Float] = []

  private var context: [Float] = []

  private init(path: String) throws {
    session = try ORTSession(env: ORTEnv(loggingLevel: .warning), modelPath: path, sessionOptions: nil)

    reset()
  }

  static func bundled() throws -> SileroModel {
    let bundle = [Bundle(for: SileroModel.self), Bundle.main]
      .lazy
      .compactMap { $0.url(forResource: "SileroVad", withExtension: "bundle") }
      .compactMap(Bundle.init(url:))
      .first

    guard let path = bundle?.path(forResource: "silero_vad", ofType: "onnx")
    else { throw ModelError("The Silero model is missing from the app.") }

    return try SileroModel(path: path)
  }

  func reset() {
    state = [Float](repeating: 0, count: Self.stateShape.reduce(1, *))
    context = [Float](repeating: 0, count: Self.contextSamples)
  }

  // Samples are normalised to -1...1.
  func probability(_ chunk: [Float]) throws -> Float {
    let input = context + chunk

    let outputs = try session.run(
      withInputs: [
        "input": .floats(input, shape: [1, input.count]),
        "state": .floats(state, shape: Self.stateShape),
        "sr": .int64s([Self.sampleRate], shape: []),
      ],
      outputNames: ["output", "stateN"],
      runOptions: nil
    )

    guard let output = outputs["output"], let next = outputs["stateN"]
    else { throw ModelError("The Silero model returned nothing.") }

    state = try next.floats()
    context = Array(input.suffix(Self.contextSamples))

    return try output.floats().first ?? 0
  }
}
