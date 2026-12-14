package expo.modules.nativeaudio.playback

import android.util.Base64
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.nativeaudio.support.AudioException
import java.nio.ByteBuffer
import java.nio.ByteOrder

internal class PlaybackChunk : Record {
    @Field
    val utteranceId: String = ""

    @Field
    val pcmBase64: String = ""

    @Field
    val sampleRate: Int = 24_000

    @Field
    val channels: Int = 1

    // Little-endian interleaved PCM16 from JS, written to AudioTrack as is.
    fun samples(): ShortArray {
        if (channels != 1 && channels != 2) throw AudioException.invalid("Invalid PCM chunk.")

        val bytes =
            try {
                Base64.decode(pcmBase64, Base64.DEFAULT)
            } catch (error: IllegalArgumentException) {
                throw AudioException.invalid("Invalid PCM chunk.")
            }

        val samples = ShortArray(bytes.size / 2)

        ByteBuffer
            .wrap(bytes)
            .order(ByteOrder.LITTLE_ENDIAN)
            .asShortBuffer()
            .get(samples)

        return samples
    }
}
