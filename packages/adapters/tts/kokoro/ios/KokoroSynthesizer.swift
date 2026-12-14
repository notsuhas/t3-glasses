import AVFoundation
import NativeAudio

// Inference runs on `queue`, which owns the model and voices; `cancelled` is shared under `lock`.
final class KokoroSynthesizer: @unchecked Sendable {
  private let queue = DispatchQueue(label: "kokoro", qos: .userInitiated)

  private let lock = NSLock()

  private var cancelled: Set<String> = []

  private var model: KokoroModel?

  private var voices: [String: VoiceStyles] = [:]

  func load(modelUri: String) async throws {
    try await onQueue {
      if self.model?.uri != modelUri {
        self.model = try KokoroModel(uri: modelUri)
      }
    }
  }

  func synthesize(_ request: SynthesisRequest) async throws {
    try await onQueue { try self.speak(request) }
  }

  func cancel(_ utteranceId: String) {
    _ = lock.withLock { cancelled.insert(utteranceId) }
  }

  private func speak(_ request: SynthesisRequest) throws {
    guard let model else { throw ModelError("Load the Kokoro model first.") }

    let voice = try voice(request.voiceUri)

    defer { _ = lock.withLock { cancelled.remove(request.utteranceId) } }

    for ids in request.chunks {
      guard !isCancelled(request.utteranceId) else { return }

      let samples = try model.waveform(
        ids: ids.map(Int64.init),
        style: voice.style(tokens: ids.count - 2),
        speed: Float(request.speed)
      )

      guard !isCancelled(request.utteranceId) else { return }

      try PcmHost.shared.play(Self.buffer(samples), utteranceId: request.utteranceId)
    }

    PcmHost.shared.finishUtterance(request.utteranceId)
  }

  private func voice(_ uri: String) throws -> VoiceStyles {
    if let cached = voices[uri] {
      return cached
    }

    let loaded = try VoiceStyles(uri: uri)

    voices[uri] = loaded

    return loaded
  }

  // Matches the Float32 non-interleaved format JS playback chunks use, so the player never reconnects.
  private static func buffer(_ samples: [Float]) throws -> AVAudioPCMBuffer {
    guard
      let format = AVAudioFormat(
        commonFormat: .pcmFormatFloat32,
        sampleRate: KokoroModel.sampleRate,
        channels: 1,
        interleaved: false
      ),
      let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(samples.count)),
      let channel = buffer.floatChannelData?[0]
    else { throw ModelError("Could not allocate a playback buffer.") }

    _ = UnsafeMutableBufferPointer(start: channel, count: samples.count).initialize(from: samples)
    buffer.frameLength = AVAudioFrameCount(samples.count)

    return buffer
  }

  private func isCancelled(_ utteranceId: String) -> Bool {
    lock.withLock { cancelled.contains(utteranceId) }
  }

  private func onQueue(_ work: @escaping () throws -> Void) async throws {
    try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
      queue.async { continuation.resume(with: Result { try work() }) }
    }
  }
}
