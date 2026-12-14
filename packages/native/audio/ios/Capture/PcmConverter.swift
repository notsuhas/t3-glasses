import AVFoundation

// Converts the input node's format to the host format: 16 kHz mono Int16.
final class PcmConverter: @unchecked Sendable {
  private let converter: AVAudioConverter

  private let target: AVAudioFormat

  init?(from source: AVAudioFormat) {
    guard
      let target = AVAudioFormat(
        commonFormat: .pcmFormatInt16,
        sampleRate: PcmHost.sampleRate,
        channels: 1,
        interleaved: true
      ),
      let converter = AVAudioConverter(from: source, to: target)
    else { return nil }

    self.target = target
    self.converter = converter
  }

  func convert(_ buffer: AVAudioPCMBuffer) -> AVAudioPCMBuffer? {
    let ratio = target.sampleRate / buffer.format.sampleRate
    let capacity = AVAudioFrameCount(Double(buffer.frameLength) * ratio) + 1

    guard let output = AVAudioPCMBuffer(pcmFormat: target, frameCapacity: capacity) else { return nil }

    var consumed = false
    var error: NSError?

    converter.convert(to: output, error: &error) { _, status in
      if consumed {
        status.pointee = .noDataNow

        return nil
      }

      consumed = true
      status.pointee = .haveData

      return buffer
    }

    return error == nil && output.frameLength > 0 ? output : nil
  }
}
