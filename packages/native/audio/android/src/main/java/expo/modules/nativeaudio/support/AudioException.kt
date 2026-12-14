package expo.modules.nativeaudio.support

import expo.modules.kotlin.exception.CodedException

internal class AudioException(
    code: String,
    message: String,
) : CodedException(code, message, null) {
    companion object {
        fun micPermissionDenied() = AudioException("micPermissionDenied", "Microphone permission is denied.")

        fun noGlassesInput() =
            AudioException("noGlassesInput", "The glasses microphone (HFP) is not available.")

        fun invalid(reason: String) = AudioException("invalid", reason)
    }
}
