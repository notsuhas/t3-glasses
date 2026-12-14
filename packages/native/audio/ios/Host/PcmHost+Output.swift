import AVFoundation

// Native producers (on-device TTS, realtime models) and barge-in detectors use these.
public extension PcmHost {
  func play(_ buffer: AVAudioPCMBuffer, utteranceId: String) {
    onMain { try? PlaybackController.shared.enqueue(buffer, utteranceId: utteranceId) }
  }

  func finishUtterance(_ utteranceId: String) {
    onMain { PlaybackController.shared.finish(utteranceId) }
  }

  func stopPlayback() {
    onMain { PlaybackController.shared.stop(reason: "stopped") }
  }

  func signalBargeIn(source: String) {
    onMain {
      PlaybackController.shared.stop(reason: "bargeIn")
      AudioEmitter.shared.emit(AudioEvent.bargeIn, ["source": source])
    }
  }

  // DispatchQueue keeps the calls in order, unlike separate Tasks.
  private func onMain(_ work: @escaping @MainActor () -> Void) {
    DispatchQueue.main.async {
      MainActor.assumeIsolated(work)
    }
  }
}
