import AVFoundation
import NativeAudio
import Speech

final class AnalyzerConsumer: PcmConsumer, @unchecked Sendable {
  let pluginId: String

  private let format: AVAudioFormat

  private let continuation: AsyncThrowingStream<AnalyzerInput, Error>.Continuation

  private var converter: AVAudioConverter?

  init(
    id: String,
    format: AVAudioFormat,
    continuation: AsyncThrowingStream<AnalyzerInput, Error>.Continuation
  ) {
    pluginId = id
    self.format = format
    self.continuation = continuation
  }

  func consume(_ frame: PcmFrame) {
    let buffer = frame.buffer

    if buffer.format == format {
      continuation.yield(AnalyzerInput(buffer: buffer))

      return
    }

    do {
      if let output = try convert(buffer) {
        continuation.yield(AnalyzerInput(buffer: output))
      }
    } catch {
      continuation.finish(throwing: error)
    }
  }

  func captureDidStop() {
    continuation.finish()
  }

  private func convert(_ buffer: AVAudioPCMBuffer) throws -> AVAudioPCMBuffer? {
    if converter?.inputFormat != buffer.format {
      converter = AVAudioConverter(from: buffer.format, to: format)
    }

    let ratio = format.sampleRate / buffer.format.sampleRate
    let capacity = AVAudioFrameCount(ceil(Double(buffer.frameLength) * ratio))

    guard let converter,
          let output = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: capacity)
    else { throw RecognitionFailure.conversion }

    var received = false
    var error: NSError?

    let status = converter.convert(to: output, error: &error) { _, inputStatus in
      inputStatus.pointee = received ? .noDataNow : .haveData
      defer { received = true }

      return received ? nil : buffer
    }

    if status == .error { throw error ?? RecognitionFailure.conversion }

    return output.frameLength > 0 ? output : nil
  }
}
