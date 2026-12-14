package expo.modules.kokorotts

import java.io.File
import java.net.URI
import java.nio.ByteBuffer
import java.nio.ByteOrder

// A voice file is 510 rows of 256 little-endian floats; the row is picked by token count.
internal class VoiceStyles(
    uri: String,
) {
    private val values: FloatArray

    init {
        val bytes = File(URI(uri)).readBytes()

        require(bytes.size == ROWS * WIDTH * Float.SIZE_BYTES) { "The voice file is the wrong size." }

        val buffer = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN).asFloatBuffer()

        values = FloatArray(buffer.remaining()).also { buffer.get(it) }
    }

    fun style(tokens: Int): FloatArray {
        val row = tokens.coerceIn(0, ROWS - 1)

        return values.copyOfRange(row * WIDTH, (row + 1) * WIDTH)
    }

    companion object {
        private const val ROWS = 510

        private const val WIDTH = 256
    }
}
