import AVFoundation
import NativeAudio

final class SystemSynthesizer {
  @MainActor private lazy var synthesizer = AVSpeechSynthesizer()

  @MainActor private var utteranceId: String?

  @MainActor private var converter = SpeechPcmConverter()

  @MainActor private var producedAudio = false

  @MainActor
  func voices() -> [[String: String]] {
    AVSpeechSynthesisVoice.speechVoices().map {
      ["id": $0.identifier, "label": $0.name, "language": $0.language]
    }
  }

  @MainActor
  func start(
    id: String,
    text: String,
    options: VoiceOptions,
    onError: @escaping @MainActor () -> Void
  ) {
    stop()

    utteranceId = id

    let utterance = AVSpeechUtterance(string: text)
    utterance.voice = options.voiceId.flatMap(AVSpeechSynthesisVoice.init(identifier:))
      ?? AVSpeechSynthesisVoice(language: options.language)
    utterance.rate = min(AVSpeechUtteranceMaximumSpeechRate, max(
      AVSpeechUtteranceMinimumSpeechRate,
      AVSpeechUtteranceDefaultSpeechRate * Float(options.speed)
    ))

    synthesizer.write(utterance) { [weak self] buffer in
      guard let buffer = buffer as? AVAudioPCMBuffer else { return }

      DispatchQueue.main.async {
        self?.receive(buffer, id: id, onError: onError)
      }
    }
  }

  @MainActor
  func stop(id: String? = nil) {
    guard let utteranceId, id == nil || utteranceId == id else { return }

    release(id: utteranceId)
    synthesizer.stopSpeaking(at: .immediate)
    PcmHost.shared.stopPlayback()
  }

  @MainActor
  func release(id: String) {
    guard utteranceId == id else { return }

    utteranceId = nil
    converter = SpeechPcmConverter()
    producedAudio = false
  }

  @MainActor
  private func receive(_ buffer: AVAudioPCMBuffer, id: String, onError: () -> Void) {
    guard utteranceId == id else { return }

    if buffer.frameLength == 0 {
      if producedAudio {
        PcmHost.shared.finishUtterance(id)
      } else {
        onError()
        stop(id: id)
      }

      return
    }

    do {
      if let converted = try converter.convert(buffer) {
        producedAudio = true
        PcmHost.shared.play(converted, utteranceId: id)
      }
    } catch {
      onError()
      stop(id: id)
    }
  }
}

struct VoiceOptions {
  let language: String

  let voiceId: String?

  let speed: Double
}
