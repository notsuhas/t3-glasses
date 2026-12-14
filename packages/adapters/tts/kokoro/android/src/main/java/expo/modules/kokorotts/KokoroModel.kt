package expo.modules.kokorotts

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import java.io.File
import java.net.URI
import java.nio.FloatBuffer
import java.nio.LongBuffer

// Kokoro-82M: padded phoneme ids, one 256-wide style row and a speed in; 24 kHz Float32 out.
internal class KokoroModel(
    val uri: String,
) : AutoCloseable {
    private val env = OrtEnvironment.getEnvironment()

    private val session = env.createSession(File(URI(uri)).path, OrtSession.SessionOptions())

    fun waveform(
        ids: LongArray,
        style: FloatArray,
        speed: Float,
    ): FloatArray {
        val inputs =
            mapOf(
                "input_ids" to
                    OnnxTensor.createTensor(env, LongBuffer.wrap(ids), longArrayOf(1, ids.size.toLong())),
                "style" to
                    OnnxTensor.createTensor(
                        env,
                        FloatBuffer.wrap(style),
                        longArrayOf(1, style.size.toLong()),
                    ),
                "speed" to
                    OnnxTensor.createTensor(
                        env,
                        FloatBuffer.wrap(floatArrayOf(speed)),
                        longArrayOf(1),
                    ),
            )

        try {
            return session.run(inputs).use { result ->
                val buffer = (result.get(0) as OnnxTensor).floatBuffer

                FloatArray(buffer.remaining()).also { buffer.get(it) }
            }
        } finally {
            inputs.values.forEach { it.close() }
        }
    }

    override fun close() = session.close()

    companion object {
        const val SAMPLE_RATE = 24_000
    }
}
