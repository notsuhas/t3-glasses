import AVFoundation

// One engine for capture and playback so voice processing can cancel Jarvis's own voice.
@MainActor
final class AudioEngineHost {
  static let shared = AudioEngineHost()

  private(set) var engine = AVAudioEngine()

  private var observer: NSObjectProtocol?

  func start() throws {
    observeConfiguration()

    guard !engine.isRunning else { return }

    engine.prepare()

    try engine.start()
  }

  func stopIfIdle() {
    guard !CaptureController.shared.isRunning, !PlaybackController.shared.isPlaying else { return }

    engine.stop()
    AudioSessionController.shared.deactivate()
  }

  func rebuild() {
    engine.stop()

    if let observer {
      NotificationCenter.default.removeObserver(observer)
    }

    observer = nil
    engine = AVAudioEngine()
    PlaybackController.shared.engineReplaced()
  }

  // A route change (e.g. HFP rate change) stops the engine; reinstall the tap and restart.
  private func observeConfiguration() {
    guard observer == nil else { return }

    observer = NotificationCenter.default.addObserver(
      forName: .AVAudioEngineConfigurationChange,
      object: engine,
      queue: .main
    ) { _ in
      MainActor.assumeIsolated {
        _ = CaptureController.shared.resume()
        PlaybackController.shared.engineReconfigured()
      }
    }
  }
}
