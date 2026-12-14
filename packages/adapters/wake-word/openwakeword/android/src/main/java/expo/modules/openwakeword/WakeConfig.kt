package expo.modules.openwakeword

import ai.onnxruntime.OrtEnvironment
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

internal class WakeConfig : Record {
    @Field val melUri: String = ""

    @Field val embeddingUri: String = ""

    @Field val modelUri: String = ""

    @Field val threshold: Double = 0.5

    @Field val refractoryFrames: Int = 25

    fun pipeline(): WakeWordPipeline {
        val env = OrtEnvironment.getEnvironment()

        return WakeWordPipeline(
            OnnxModel(env, melUri),
            OnnxModel(env, embeddingUri),
            OnnxModel(env, modelUri),
        )
    }
}
