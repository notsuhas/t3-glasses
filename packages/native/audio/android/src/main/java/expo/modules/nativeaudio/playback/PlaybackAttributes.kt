package expo.modules.nativeaudio.playback

import android.media.AudioAttributes

internal object PlaybackAttributes {
    // Communication usage follows the HFP route while the glasses mic is open.
    fun speech(communication: Boolean): AudioAttributes =
        AudioAttributes
            .Builder()
            .setUsage(usage(communication))
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
            .build()

    private fun usage(communication: Boolean) =
        when (communication) {
            true -> AudioAttributes.USAGE_VOICE_COMMUNICATION
            false -> AudioAttributes.USAGE_ASSISTANT
        }
}
