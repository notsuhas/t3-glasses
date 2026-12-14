package expo.modules.openwakeword

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import java.io.File
import java.net.URI
import java.nio.FloatBuffer

// One ONNX session with a single Float32 input and output, as each openWakeWord stage has.
internal class OnnxModel(
    private val env: OrtEnvironment,
    uri: String,
) : AutoCloseable {
    private val session: OrtSession = env.createSession(File(URI(uri)).path, OrtSession.SessionOptions())

    private val input = session.inputNames.first()

    fun run(
        values: FloatArray,
        shape: LongArray,
    ): FloatArray =
        OnnxTensor.createTensor(env, FloatBuffer.wrap(values), shape).use { tensor ->
            session.run(mapOf(input to tensor)).use { result ->
                val buffer = (result.get(0) as OnnxTensor).floatBuffer

                FloatArray(buffer.remaining()).also { buffer.get(it) }
            }
        }

    override fun close() = session.close()
}
