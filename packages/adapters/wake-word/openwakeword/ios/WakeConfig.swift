import ExpoModulesCore
import onnxruntime_objc

struct WakeConfig: Record {
  @Field var melUri: String = ""

  @Field var embeddingUri: String = ""

  @Field var modelUri: String = ""

  @Field var threshold: Double = 0.5

  @Field var refractoryFrames: Int = 25

  func pipeline() throws -> WakeWordPipeline {
    let env = try ORTEnv(loggingLevel: .warning)

    return try WakeWordPipeline(
      mel: OnnxModel(env: env, uri: melUri),
      embedding: OnnxModel(env: env, uri: embeddingUri),
      wake: OnnxModel(env: env, uri: modelUri)
    )
  }
}
