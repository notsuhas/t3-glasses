import AVFoundation

// Plays TTS and realtime PCM in order, ducking other audio while Jarvis speaks.
@MainActor
final class PlaybackController {
  static let shared = PlaybackController()

  private var player = AVAudioPlayerNode()

  private var format: AVAudioFormat?

  private var scheduled: [String: Int] = [:]

  private var finished: Set<String> = []

  // Bumped on stop so completions from flushed buffers are ignored.
  private var generation = 0

  var isPlaying: Bool { !scheduled.isEmpty }

  func enqueue(_ buffer: AVAudioPCMBuffer, utteranceId: String) throws {
    try connect(buffer.format)
    try AudioSessionController.shared.setDucking(true)
    try AudioEngineHost.shared.start()

    if scheduled[utteranceId] == nil {
      AudioEmitter.shared.emit(AudioEvent.playbackStart, ["utteranceId": utteranceId])
    }

    scheduled[utteranceId, default: 0] += 1

    let generation = generation

    player.scheduleBuffer(buffer, completionCallbackType: .dataPlayedBack) { _ in
      DispatchQueue.main.async {
        MainActor.assumeIsolated { PlaybackController.shared.played(utteranceId, generation) }
      }
    }

    if !player.isPlaying {
      player.play()
    }
  }

  func finish(_ utteranceId: String) {
    finished.insert(utteranceId)

    if scheduled[utteranceId] == nil || scheduled[utteranceId] == 0 {
      end(utteranceId, reason: "finished")
    }
  }

  func stop(reason: String) {
    generation += 1
    player.stop()

    for utteranceId in scheduled.keys {
      AudioEmitter.shared.emit(AudioEvent.playbackEnd, ["utteranceId": utteranceId, "reason": reason])
    }

    scheduled.removeAll()
    finished.removeAll()
    idle()
  }

  func engineReplaced() {
    player = AVAudioPlayerNode()
    format = nil
  }

  func engineReconfigured() {
    guard isPlaying else { return }

    stop(reason: "interrupted")
  }

  private func played(_ utteranceId: String, _ generation: Int) {
    guard generation == self.generation, let count = scheduled[utteranceId] else { return }

    scheduled[utteranceId] = count - 1

    if count - 1 == 0, finished.contains(utteranceId) {
      end(utteranceId, reason: "finished")
    }
  }

  private func end(_ utteranceId: String, reason: String) {
    scheduled[utteranceId] = nil
    finished.remove(utteranceId)
    AudioEmitter.shared.emit(AudioEvent.playbackEnd, ["utteranceId": utteranceId, "reason": reason])
    idle()
  }

  private func idle() {
    guard scheduled.isEmpty else { return }

    try? AudioSessionController.shared.setDucking(false)
    AudioEngineHost.shared.stopIfIdle()
  }

  private func connect(_ next: AVAudioFormat) throws {
    let engine = AudioEngineHost.shared.engine

    if player.engine == nil {
      engine.attach(player)
    }

    guard format != next else { return }

    guard scheduled.isEmpty
    else { throw AudioError.invalid("Finish the current utterance before changing format.") }

    engine.connect(player, to: engine.mainMixerNode, format: next)
    format = next
  }
}
