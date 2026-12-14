enum AudioEvent {
  static let routeChange = "onRouteChange"

  static let interruption = "onInterruption"

  static let captureState = "onCaptureState"

  static let captureLevel = "onCaptureLevel"

  static let pcm = "onPcm"

  static let playbackStart = "onPlaybackStart"

  static let playbackEnd = "onPlaybackEnd"

  static let playbackLevel = "onPlaybackLevel"

  static let bargeIn = "onBargeIn"

  static let pluginEvent = "onPluginEvent"

  static let all = [
    routeChange, interruption, captureState, captureLevel, pcm, playbackStart, playbackEnd, playbackLevel,
    bargeIn, pluginEvent,
  ]
}
