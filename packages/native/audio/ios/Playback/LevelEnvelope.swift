import AVFoundation

// Per-20 ms RMS of queued playback, read back at the frame the listener hears.
struct LevelEnvelope {
  private let windowFrames: Int

  private var levels: [Float] = []

  private var head = 0

  // Window index of levels[head] on the player timeline.
  private var first = 0

  private var sumOfSquares: Float = 0

  private var frames = 0

  init(sampleRate: Double) {
    windowFrames = max(Int(sampleRate / 50), 1)
  }

  private var end: Int { (first + levels.count - head) * windowFrames + frames }

  mutating func append(_ buffer: AVAudioPCMBuffer, at now: Int) {
    if now > end || now < first * windowFrames {
      reset(at: now)
    }

    guard let data = buffer.floatChannelData else { return }

    let channels = Int(buffer.format.channelCount)

    for frame in 0 ..< Int(buffer.frameLength) {
      for channel in 0 ..< channels {
        sumOfSquares += data[channel][frame] * data[channel][frame]
      }

      frames += 1

      guard frames == windowFrames else { continue }

      levels.append((sumOfSquares / Float(windowFrames * channels)).squareRoot())
      sumOfSquares = 0
      frames = 0
    }
  }

  mutating func level(at frame: Int) -> Float {
    let index = head + frame / windowFrames - first

    guard frame >= 0, index >= head, index < levels.count else { return 0 }

    first += index - head
    head = index

    if head >= 256, head * 2 >= levels.count {
      levels.removeFirst(head)
      head = 0
    }

    return levels[head]
  }

  mutating func reset(at frame: Int = 0) {
    levels.removeAll(keepingCapacity: true)
    head = 0
    first = frame / windowFrames
    sumOfSquares = 0
    frames = 0
  }
}
