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
                        READ_FRAMES * 8,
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
        val buffer = ShortArray(READ_FRAMES)

        while (running) {
            val count = recorder.read(buffer, 0, READ_FRAMES, AudioRecord.READ_BLOCKING)

            if (count == AudioRecord.ERROR_DEAD_OBJECT) {
                AudioRuntime.mainHandler.post { SessionObserver.captureReset() }

                return
            }

            if (count <= 0) continue

            val frame = PcmFrame(buffer.copyOf(count), System.nanoTime(), options.source.value)

            meter.add(frame)
            PcmHost.deliver(frame)
        }
    }

    private companion object {
        const val READ_FRAMES = 1_024

        const val JOIN_TIMEOUT_MS = 500L
    }
}
