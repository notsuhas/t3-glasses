package expo.modules.nativeglasses.support

internal object GlassesEvent {
    const val REGISTRATION_STATE = "onRegistrationState"

    const val REGISTRATION_REQUEST = "onRegistrationRequest"

    const val DEVICES = "onDevices"

    const val DEVICE_STATE = "onDeviceState"

    const val SESSION_STATE = "onSessionState"

    const val SESSION_ERROR = "onSessionError"

    const val CAMERA_STATE = "onCameraState"

    const val INPUTS_STATE = "onInputsState"

    const val INPUTS_REATTACHED = "onInputsReattached"

    const val INPUT = "onInput"

    const val SPEECH_STATE = "onSpeechState"

    const val TRANSCRIPTION = "onTranscription"

    const val VOICE_INVOCATION = "onVoiceInvocation"

    const val CAPABILITY_ERROR = "onCapabilityError"

    val all =
        arrayOf(
            REGISTRATION_STATE,
            REGISTRATION_REQUEST,
            DEVICES,
            DEVICE_STATE,
            SESSION_STATE,
            SESSION_ERROR,
            CAMERA_STATE,
            INPUTS_STATE,
            INPUTS_REATTACHED,
            INPUT,
            SPEECH_STATE,
            TRANSCRIPTION,
            VOICE_INVOCATION,
            CAPABILITY_ERROR,
        )
}
