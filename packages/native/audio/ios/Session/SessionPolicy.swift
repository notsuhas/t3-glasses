import AVFoundation

// HFP and A2DP are exclusive: only the glasses mic needs HFP; everything else keeps A2DP.
enum SessionPolicy {
  static func category(
    capture: MicSource?,
    ducking: Bool
  ) -> (AVAudioSession.Category, AVAudioSession.CategoryOptions) {
    var options: AVAudioSession.CategoryOptions = ducking ? [.duckOthers] : [.mixWithOthers]

    switch capture {
    case .glasses:
      options.formUnion([.allowBluetoothHFP, .defaultToSpeaker])

      return (.playAndRecord, options)
    case .phone:
      options.formUnion([.allowBluetoothA2DP, .defaultToSpeaker])

      return (.playAndRecord, options)
    case nil:
      return (.playback, options)
    }
  }

  static func preferredInput(
    for source: MicSource,
    in session: AVAudioSession
  ) -> AVAudioSessionPortDescription? {
    let inputs = session.availableInputs ?? []

    switch source {
    case .glasses: return inputs.first { $0.portType == .bluetoothHFP }
    case .phone: return inputs.first { $0.portType == .builtInMic }
    }
  }
}
