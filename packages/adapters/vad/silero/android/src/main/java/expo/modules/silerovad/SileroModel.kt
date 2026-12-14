package expo.modules.silerovad

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import android.content.Context
import java.nio.FloatBuffer
import java.nio.LongBuffer

// Silero VAD v5: 512 new samples plus 64 of context, with recurrent state carried between calls.
internal class SileroModel private constructor(
    model: ByteArray,
) : AutoCloseable {
    private val env = OrtEnvironment.getEnvironment()

    private val session = env.createSession(model, OrtSession.SessionOptions())

    private var state = FloatArray(STATE_SIZE)

    private var context = FloatArray(CONTEXT_SAMPLES)

    fun reset() {
        state = FloatArray(STATE_SIZE)
        context = FloatArray(CONTEXT_SAMPLES)
    }

    // Samples are normalised to -1..1.
    fun probability(chunk: FloatArray): Float {
        val input = context + chunk

        val inputs =
            mapOf(
                "input" to
                    OnnxTensor.createTensor(
                        env,
                        FloatBuffer.wrap(input),
                        longArrayOf(1, input.size.toLong()),
                    ),
                "state" to OnnxTensor.createTensor(env, FloatBuffer.wrap(state), STATE_SHAPE),
                "sr" to
                    OnnxTensor.createTensor(
                        env,
                        LongBuffer.wrap(longArrayOf(SAMPLE_RATE)),
                        longArrayOf(),
                    ),
            )

        try {
            return session.run(inputs).use { result ->
                state = floats(result.get(1))
                context = input.copyOfRange(input.size - CONTEXT_SAMPLES, input.size)

                floats(result.get(0)).firstOrNull() ?: 0f
            }
        } finally {
            inputs.values.forEach { it.close() }
        }
    }

    override fun close() = session.close()

    private fun floats(value: Any): FloatArray {
        val buffer = (value as OnnxTensor).floatBuffer

        return FloatArray(buffer.remaining()).also { buffer.get(it) }
    }

    companion object {
        const val CHUNK_SAMPLES = 512

        private const val CONTEXT_SAMPLES = 64

        private const val SAMPLE_RATE = 16_000L

        private const val STATE_SIZE = 2 * 1 * 128

        private val STATE_SHAPE = longArrayOf(2, 1, 128)

        fun bundled(context: Context) =
            SileroModel(context.assets.open("silero_vad.onnx").use { it.readBytes() })
    }
}
