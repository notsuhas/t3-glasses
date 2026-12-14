import AVFoundation
import ExpoModulesCore

struct PlaybackChunk: Record {
  @Field var utteranceId: String = ""

  @Field var pcmBase64: String = ""

  @Field var sampleRate: Double = 24000

  @Field var channels: Int = 1

  // Int16 interleaved PCM from JS into the Float32 buffers AVAudioPlayerNode plays.
  func buffer() throws -> AVAudioPCMBuffer {
    guard
      let data = Data(base64Encoded: pcmBase64),
      channels == 1 || channels == 2,
      let format = AVAudioFormat(
        commonFormat: .pcmFormatFloat32,
        sampleRate: sampleRate,
        channels: AVAudioChannelCount(channels),
        interleaved: false
      )
    else { throw AudioError.invalid("Invalid PCM chunk.") }

    let frames = data.count / (MemoryLayout<Int16>.size * channels)

    guard
      let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(frames)),
      let output = buffer.floatChannelData
    else { throw AudioError.invalid("Could not allocate a playback buffer.") }

    data.withUnsafeBytes { raw in
      let samples = raw.bindMemory(to: Int16.self)

      for frame in 0 ..< frames {
        for channel in 0 ..< channels {
          output[channel][frame] = Float(samples[frame * channels + channel]) / Float(Int16.max)
        }
      }
    }

    buffer.frameLength = AVAudioFrameCount(frames)

    return buffer
  }
}
