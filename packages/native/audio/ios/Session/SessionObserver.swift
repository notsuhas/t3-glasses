import AVFoundation

@MainActor
final class SessionObserver {
  static let shared = SessionObserver()

  private var observers: [NSObjectProtocol] = []

  func start() {
    guard observers.isEmpty else { return }

    let center = NotificationCenter.default
    let session = AVAudioSession.sharedInstance()

    observers = [
      center
        .addObserver(
          forName: AVAudioSession.interruptionNotification,
          object: session,
          queue: .main
        ) { note in
          let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt
          let began = raw.flatMap(AVAudioSession.InterruptionType.init(rawValue:)) == .began

          MainActor.assumeIsolated { SessionObserver.shared.interrupted(began: began) }
        },
      center
        .addObserver(forName: AVAudioSession.routeChangeNotification, object: session, queue: .main) { note in
          let raw = note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt
          let reason = raw.flatMap(AVAudioSession.RouteChangeReason.init(rawValue:)) ?? .unknown

          MainActor.assumeIsolated { SessionObserver.shared.routeChanged(reason) }
        },
      center.addObserver(
        forName: AVAudioSession.mediaServicesWereResetNotification,
        object: session,
        queue: .main
      ) { _ in
        MainActor.assumeIsolated { SessionObserver.shared.mediaServicesReset() }
      },
    ]
  }

  func stop() {
    for observer in observers {
      NotificationCenter.default.removeObserver(observer)
    }

    observers = []
  }

  // Calls, Siri and other recording apps land here; a failed resume is the app's cue to notify.
  private func interrupted(began: Bool) {
    if began {
      PlaybackController.shared.stop(reason: "interrupted")
      AudioEmitter.shared.emit(AudioEvent.interruption, ["phase": "began"])

      return
    }

    let resumed = CaptureController.shared.resume()

    AudioEmitter.shared.emit(AudioEvent.interruption, ["phase": "ended", "resumed": resumed])
  }

  private func routeChanged(_ reason: AVAudioSession.RouteChangeReason) {
    var body = AudioSessionController.shared.route()

    body["reason"] = RouteNames.reason(reason)
    AudioEmitter.shared.emit(AudioEvent.routeChange, body)
  }

  private func mediaServicesReset() {
    PlaybackController.shared.stop(reason: "interrupted")
    AudioEngineHost.shared.rebuild()

    let resumed = (try? AudioSessionController.shared.reapply()) != nil && CaptureController.shared.resume()

    AudioEmitter.shared.emit(AudioEvent.interruption, ["phase": "reset", "resumed": resumed])
  }
}
