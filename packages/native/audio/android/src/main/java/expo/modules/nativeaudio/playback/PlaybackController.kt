package expo.modules.nativeaudio.playback

import expo.modules.nativeaudio.session.AudioSessionController
import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import expo.modules.nativeaudio.support.AudioException
import expo.modules.nativeaudio.support.AudioRuntime

// Plays TTS and realtime PCM in order, ducking other audio while speech plays.
internal object PlaybackController {
    private var track: PcmTrack? = null

    // Frame position at which each scheduled utterance ends.
    private val ends = mutableMapOf<String, Long>()

    private val finished = mutableSetOf<String>()

    val isPlaying: Boolean
        get() = ends.isNotEmpty()

    fun enqueue(
        samples: ShortArray,
        sampleRate: Int,
        channels: Int,
        utteranceId: String,
    ) {
        val current = connect(sampleRate, channels)

        AudioSessionController.setDucking(true)

        if (!ends.containsKey(utteranceId)) {
            AudioEmitter.emit(AudioEvent.PLAYBACK_START, mapOf("utteranceId" to utteranceId))
        }

        ends[utteranceId] = current.write(samples)
    }

    fun finish(utteranceId: String) {
        if (!ends.containsKey(utteranceId)) return end(utteranceId, "finished")

        finished.add(utteranceId)
        track?.padTail()
        arm()
    }

    fun stop(reason: String) {
        track?.release()
        track = null

        for (utteranceId in ends.keys) {
            AudioEmitter.emit(
                AudioEvent.PLAYBACK_END,
                mapOf("utteranceId" to utteranceId, "reason" to reason),
            )
        }

        ends.clear()
        finished.clear()
        idle()
    }

    private fun markerReached(source: PcmTrack) {
        if (source !== track) return

        val position = source.position
        val done = finished.filter { (ends[it] ?: 0L) <= position }

        done.forEach { end(it, "finished") }
        arm()
    }

    private fun arm() {
        val current = track ?: return
        val next = finished.mapNotNull { ends[it] }.minOrNull() ?: return

        if (current.position >= next) {
            AudioRuntime.mainHandler.post { markerReached(current) }

            return
        }

        current.mark(next)
    }

    private fun end(
        utteranceId: String,
        reason: String,
    ) {
        ends.remove(utteranceId)
        finished.remove(utteranceId)
        AudioEmitter.emit(AudioEvent.PLAYBACK_END, mapOf("utteranceId" to utteranceId, "reason" to reason))
        idle()
    }

    private fun idle() {
        if (ends.isNotEmpty()) return

        track?.release()
        track = null
        AudioSessionController.setDucking(false)
        AudioEmitter.emit(AudioEvent.PLAYBACK_LEVEL, mapOf("rms" to 0.0))
    }

    private fun levelReached(
        source: PcmTrack,
        rms: Float,
    ) {
        if (source === track) AudioEmitter.emit(AudioEvent.PLAYBACK_LEVEL, mapOf("rms" to rms.toDouble()))
    }

    private fun connect(
        sampleRate: Int,
        channels: Int,
    ): PcmTrack {
        val current = track

        if (current != null && current.sampleRate == sampleRate &&
            current.channels == channels
        ) {
            return current
        }

        if (ends.isNotEmpty()) {
            throw AudioException.invalid(
                "Finish the current utterance before changing format.",
            )
        }

        current?.release()

        return PcmTrack(
            sampleRate,
            channels,
            AudioSessionController.isCommunication,
            ::markerReached,
            ::levelReached,
        ).also { track = it }
    }
}
