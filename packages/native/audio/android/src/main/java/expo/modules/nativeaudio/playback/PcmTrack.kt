package expo.modules.nativeaudio.playback

import android.media.AudioFormat
import android.media.AudioTrack
import expo.modules.nativeaudio.support.AudioRuntime
import java.util.concurrent.Executors

// A streaming AudioTrack fed from its own writer thread so blocking writes never stall the main thread.
internal class PcmTrack(
    val sampleRate: Int,
    val channels: Int,
    communication: Boolean,
    private val onMarker: (PcmTrack) -> Unit,
    private val onLevel: (PcmTrack, Float) -> Unit,
) {
    private val format =
        AudioFormat
            .Builder()
            .setSampleRate(sampleRate)
            .setChannelMask(
                if (channels ==
                    2
                ) {
                    AudioFormat.CHANNEL_OUT_STEREO
                } else {
                    AudioFormat.CHANNEL_OUT_MONO
                },
            ).setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .build()

    private val bufferBytes =
        AudioTrack.getMinBufferSize(
            sampleRate,
            format.channelMask,
            AudioFormat.ENCODING_PCM_16BIT,
        )

    private val track =
        AudioTrack
            .Builder()
            .setAudioAttributes(PlaybackAttributes.speech(communication))
            .setAudioFormat(format)
            .setTransferMode(AudioTrack.MODE_STREAM)
            .setBufferSizeInBytes(bufferBytes)
            .build()

    private val writer = Executors.newSingleThreadExecutor()

    private val envelope = LevelEnvelope(sampleRate, channels)

    @Volatile
    private var released = false

    private var queuedFrames = 0L

    val position: Long
        get() = track.playbackHeadPosition.toLong()

    init {
        track.setPlaybackPositionUpdateListener(
            object : AudioTrack.OnPlaybackPositionUpdateListener {
                override fun onMarkerReached(track: AudioTrack) = onMarker(this@PcmTrack)

                override fun onPeriodicNotification(track: AudioTrack) =
                    onLevel(this@PcmTrack, envelope.level(position))
            },
            AudioRuntime.mainHandler,
        )
        track.positionNotificationPeriod = sampleRate / LEVEL_RATE

        track.play()
    }

    // Returns the frame position at which these samples finish playing.
    fun write(samples: ShortArray): Long {
        queuedFrames += samples.size / channels
        envelope.append(samples)

        writer.execute {
            if (!released) track.write(samples, 0, samples.size, AudioTrack.WRITE_BLOCKING)
        }

        return queuedFrames
    }

    // Silence pushes a short tail past AudioTrack's start threshold so it actually plays out.
    fun padTail() {
        write(ShortArray(bufferBytes / 2))
    }

    fun mark(frame: Long) {
        track.notificationMarkerPosition = frame.toInt()
    }

    // Flushing unblocks an in-flight write; the release then runs after it on the writer thread.
    fun release() {
        released = true
        track.pause()
        track.flush()
        writer.execute { track.release() }
        writer.shutdown()
    }

    private companion object {
        // Level events per second of played audio.
        const val LEVEL_RATE = 50
    }
}
