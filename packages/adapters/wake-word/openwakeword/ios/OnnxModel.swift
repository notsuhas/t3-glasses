import Foundation
import onnxruntime_objc

// One ONNX session with a single Float32 input and output, as each openWakeWord stage has.
final class OnnxModel {
  private let session: ORTSession

  private let input: String

  private let output: String

  init(env: ORTEnv, uri: String) throws {
    guard let path = URL(string: uri)?.path(percentEncoded: false)
    else { throw ModelError("Invalid model location.") }

    session = try ORTSession(env: env, modelPath: path, sessionOptions: nil)

    guard let input = try session.inputNames().first, let output = try session.outputNames().first
    else { throw ModelError("The model has no input or output.") }

    self.input = input
    self.output = output
  }

  func run(_ values: [Float], shape: [Int]) throws -> [Float] {
    let outputs = try session.run(
      withInputs: [input: .floats(values, shape: shape)],
      outputNames: [output],
      runOptions: nil
    )

    guard let result = outputs[output] else { throw ModelError("The model returned nothing.") }

    return try result.floats()
  }
}
