enum GlassesEvent {
  static let registrationState = "onRegistrationState"

  static let registrationRequest = "onRegistrationRequest"

  static let devices = "onDevices"

  static let deviceState = "onDeviceState"

  static let sessionState = "onSessionState"

  static let sessionError = "onSessionError"

  static let cameraState = "onCameraState"

  static let inputsState = "onInputsState"

  static let inputsReattached = "onInputsReattached"

  static let input = "onInput"

  static let speechState = "onSpeechState"

  static let transcription = "onTranscription"

  static let voiceInvocation = "onVoiceInvocation"

  static let capabilityError = "onCapabilityError"

  static let all = [
    registrationState, registrationRequest, devices, deviceState, sessionState, sessionError,
    cameraState, inputsState, inputsReattached, input, speechState, transcription,
    voiceInvocation, capabilityError,
  ]
}
