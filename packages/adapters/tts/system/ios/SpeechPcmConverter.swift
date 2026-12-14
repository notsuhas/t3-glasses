import AVFoundation

struct SpeechPcmConverter {
  private static let outputRate: Double = 24000

  private var converter: AVAudioConverter?

  mutating func convert(_ input: AVAudioPCMBuffer) throws -> AVAudioPCMBuffer? {
    guard let format = AVAudioFormat(
      commonFormat: .pcmFormatFloat32,
      sampleRate: Self.outputRate,
      channels: 1,
      interleaved: false
    ) else { throw SynthesisFailure.conversion }

    if converter?.inputFormat != input.format {
      converter = AVAudioConverter(from: input.format, to: format)
    }

    let ratio = format.sampleRate / input.format.sampleRate
    let capacity = AVAudioFrameCount(ceil(Double(input.frameLength) * ratio))

    guard let converter, let output = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: capacity)
    else { throw SynthesisFailure.conversion }

    var supplied = false
    var error: NSError?

    let status = converter.convert(to: output, error: &error) { _, state in
      state.pointee = supplied ? .noDataNow : .haveData
      defer { supplied = true }

      return supplied ? nil : input
    }

    if status == .error { throw error ?? SynthesisFailure.conversion }

    return output.frameLength > 0 ? output : nil
  }
}

private enum SynthesisFailure: Error {
  case conversion
}
