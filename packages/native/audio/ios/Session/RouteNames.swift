import AVFoundation

enum RouteNames {
  static func route(_ route: AVAudioSessionRouteDescription) -> [String: Any?] {
    ["inputs": route.inputs.map(port), "outputs": route.outputs.map(port)]
  }

  static func port(_ port: AVAudioSessionPortDescription) -> [String: Any?] {
    ["port": kind(port.portType), "name": port.portName]
  }

  static func reason(_ reason: AVAudioSession.RouteChangeReason) -> String {
    switch reason {
    case .newDeviceAvailable: "newDeviceAvailable"
    case .oldDeviceUnavailable: "oldDeviceUnavailable"
    case .categoryChange: "categoryChange"
    case .override: "override"
    case .wakeFromSleep: "wakeFromSleep"
    case .noSuitableRouteForCategory: "noSuitableRouteForCategory"
    case .routeConfigurationChange: "routeConfigurationChange"
    case .unknown: "unknown"
    @unknown default: "unknown"
    }
  }

  private static func kind(_ type: AVAudioSession.Port) -> String {
    switch type {
    case .bluetoothHFP: "bluetoothHFP"
    case .bluetoothA2DP: "bluetoothA2DP"
    case .bluetoothLE: "bluetoothLE"
    case .builtInMic: "builtInMic"
    case .builtInSpeaker: "builtInSpeaker"
    case .builtInReceiver: "builtInReceiver"
    case .headphones, .headsetMic, .usbAudio: "wired"
    default: "other"
    }
  }
}
