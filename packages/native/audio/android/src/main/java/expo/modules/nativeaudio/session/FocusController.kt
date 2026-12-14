package expo.modules.nativeaudio.session

import android.media.AudioFocusRequest
import android.media.AudioManager
import expo.modules.nativeaudio.playback.PlaybackAttributes
import expo.modules.nativeaudio.support.AudioRuntime

// Focus is held only while speech plays, ducking others like iOS's duckOthers.
internal object FocusController {
    private var request: AudioFocusRequest? = null

    private var wanted = false

    // Kept through a transient loss so the matching gain can report the interruption's end.
    private var transientlyLost = false

    fun setWanted(enabled: Boolean) {
        wanted = enabled

        if (enabled) acquire() else releaseUnlessWaiting()
    }

    fun release() {
        request?.let(AudioRuntime.manager::abandonAudioFocusRequest)
        request = null
        transientlyLost = false
    }

    private fun acquire() {
        if (request != null) return

        val next =
            AudioFocusRequest
                .Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                .setAudioAttributes(PlaybackAttributes.speech(communication = false))
                .setOnAudioFocusChangeListener(::changed, AudioRuntime.mainHandler)
                .build()

        AudioRuntime.manager.requestAudioFocus(next)
        request = next
    }

    private fun releaseUnlessWaiting() {
        if (!transientlyLost) release()
    }

    private fun changed(change: Int) {
        when (change) {
            AudioManager.AUDIOFOCUS_LOSS -> {
                release()
                SessionObserver.interrupted(began = true)
            }

            AudioManager.AUDIOFOCUS_LOSS_TRANSIENT -> {
                transientlyLost = true
                SessionObserver.interrupted(began = true)
            }

            AudioManager.AUDIOFOCUS_GAIN -> {
                if (!transientlyLost) return

                transientlyLost = false

                if (!wanted) release()

                SessionObserver.interrupted(began = false)
            }
        }
    }
}
