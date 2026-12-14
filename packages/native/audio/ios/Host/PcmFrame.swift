import AVFoundation

// One captured chunk in the host format: 16 kHz, mono, Int16.
public struct PcmFrame: @unchecked Sendable {
  public let buffer: AVAudioPCMBuffer

  public let hostTime: UInt64

  public let source: String

  public var samples: UnsafeBufferPointer<Int16> {
    guard let channel = buffer.int16ChannelData else { return UnsafeBufferPointer(start: nil, count: 0) }

    return UnsafeBufferPointer(start: channel[0], count: Int(buffer.frameLength))
  }
}
