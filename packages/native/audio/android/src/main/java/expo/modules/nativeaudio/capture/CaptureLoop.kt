package expo.modules.nativeaudio.capture

import android.annotation.SuppressLint
import android.media.AudioDeviceInfo
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.media.audiofx.AcousticEchoCanceler
import android.media.audiofx.AudioEffect
import android.media.audiofx.NoiseSuppressor
import android.os.Process
import expo.modules.nativeaudio.host.PcmFrame
import expo.modules.nativeaudio.host.PcmHost
import expo.modules.nativeaudio.session.CaptureOptions
import expo.modules.nativeaudio.session.SessionObserver
import expo.modules.nativeaudio.support.AudioException
import expo.modules.nativeaudio.support.AudioRuntime

// One AudioRecord at the host format (16 kHz mono PCM16) and the thread that reads it.
internal class CaptureLoop(
    private val options: CaptureOptions,
    private val preferred: AudioDeviceInfo?,
) {
    @Volatile
    private var running = false

    private var record: AudioRecord? = null

    private var effects: List<AudioEffect> = emptyList()

    private var thread: Thread? = null

    val routedDevice: AudioDeviceInfo?
        get() = record?.routedDevice

    val sessionId: Int?
        get() = record?.audioSessionId

    // CaptureController checks RECORD_AUDIO before building a loop.
    @SuppressLint("MissingPermission")
    fun start() {
        val format =
            AudioFormat
                .Builder()
                .setSampleRate(PcmHost.SAMPLE_RATE)
                .setChannelMask(AudioFormat.CHANNEL_IN_MONO)
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .build()

        val minimum =
            AudioRecord.getMinBufferSize(
                PcmHost.SAMPLE_RATE,
                AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT,
            )
        val next =
            AudioRecord
                .Builder()
                .setAudioSource(audioSource())
                .setAudioFormat(format)
                .setBufferSizeInBytes(
                    maxOf(
                        minimum,
                        DELIVER_FRAMES * 8,
                    ),
                ).build()

        if (next.state != AudioRecord.STATE_INITIALIZED) {
            next.release()

            throw AudioException.invalid("The microphone has no usable format.")
        }

        preferred?.let(next::setPreferredDevice)
        effects = if (options.voiceProcessing) voiceEffects(next.audioSessionId) else emptyList()
        next.startRecording()
        record = next
        running = true
        thread = Thread(::read, "pcm-capture").also(Thread::start)
    }

    fun stop() {
        running = false
        record?.stop()
        thread?.join(JOIN_TIMEOUT_MS)
        effects.forEach(AudioEffect::release)
        record?.release()
        record = null
        thread = null
    }

    // The voice-communication source runs the platform echo canceller, like iOS voice processing.
    private fun audioSource() =
        when (options.voiceProcessing) {
            true -> MediaRecorder.AudioSource.VOICE_COMMUNICATION
            false -> MediaRecorder.AudioSource.VOICE_RECOGNITION
        }

    private fun voiceEffects(session: Int): List<AudioEffect> {
        val echo = if (AcousticEchoCanceler.isAvailable()) AcousticEchoCanceler.create(session) else null
        val noise = if (NoiseSuppressor.isAvailable()) NoiseSuppressor.create(session) else null

        return listOfNotNull(echo, noise).onEach { it.enabled = true }
    }

    private fun read() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO)

        val recorder = record ?: return
        val meter = LevelMeter(options.source.value)
        val buffer = ShortArray(DELIVER_FRAMES)
        var filled = 0

        // Reads one level window at a time but hands consumers the same ~60 ms frames as before.
        while (running) {
            val wanted = minOf(LevelMeter.WINDOW_FRAMES, DELIVER_FRAMES - filled)
            val count = recorder.read(buffer, filled, wanted, AudioRecord.READ_BLOCKING)

            if (count == AudioRecord.ERROR_DEAD_OBJECT) {
                AudioRuntime.mainHandler.post { SessionObserver.captureReset() }

                return
            }

            if (count <= 0) continue

            meter.add(buffer, filled, count)
            filled += count

            if (filled < DELIVER_FRAMES) continue

            PcmHost.deliver(PcmFrame(buffer.copyOf(filled), System.nanoTime(), options.source.value))
            filled = 0
        }
    }

    private companion object {
        const val DELIVER_FRAMES = LevelMeter.WINDOW_FRAMES * 3

        const val JOIN_TIMEOUT_MS = 500L
    }
}
