package expo.modules.systemtts

import android.media.AudioFormat
import java.nio.ByteBuffer
import java.nio.ByteOrder

internal data class SpeechPcmFormat(
    val sampleRate: Int,
    val encoding: Int,
    val channels: Int,
) {
    fun decode(bytes: ByteArray): ShortArray? {
        if (sampleRate <= 0 || channels !in 1..2) return null

        val source = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)

        return when (encoding) {
            AudioFormat.ENCODING_PCM_8BIT -> {
                ShortArray(bytes.size) { index ->
                    (((bytes[index].toInt() and 0xff) - 128) shl 8).toShort()
                }
            }

            AudioFormat.ENCODING_PCM_16BIT -> {
                ShortArray(bytes.size / Short.SIZE_BYTES).also {
                    source.asShortBuffer().get(it)
                }
            }

            AudioFormat.ENCODING_PCM_FLOAT -> {
                ShortArray(bytes.size / Float.SIZE_BYTES) {
                    (source.float.coerceIn(-1f, 1f) * Short.MAX_VALUE).toInt().toShort()
                }
            }

            else -> {
                null
            }
        }
    }
}
