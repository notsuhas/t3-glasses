// Silero's hysteresis: start after a run of speech, end after a run of silence below the lower threshold.
struct SpeechGate {
  enum Edge {
    case start

    case end
  }

  let threshold: Float

  let negThreshold: Float

  let minSpeech: Int

  let minSilence: Int

  private(set) var speaking = false

  private var speechRun = 0

  private var silenceRun = 0

  init(threshold: Float, negThreshold: Float, minSpeech: Int, minSilence: Int) {
    self.threshold = threshold
    self.negThreshold = negThreshold
    self.minSpeech = minSpeech
    self.minSilence = minSilence
  }

  mutating func update(_ probability: Float) -> Edge? {
    speaking ? whileSpeaking(probability) : whileSilent(probability)
  }

  mutating func reset() {
    speaking = false
    speechRun = 0
    silenceRun = 0
  }

  private mutating func whileSilent(_ probability: Float) -> Edge? {
    speechRun = probability >= threshold ? speechRun + 1 : 0

    guard speechRun >= minSpeech else { return nil }

    speaking = true
    silenceRun = 0

    return .start
  }

  // Scores between the thresholds extend a silence that has begun but never start one.
  private mutating func whileSpeaking(_ probability: Float) -> Edge? {
    if probability >= threshold {
      silenceRun = 0
    } else if probability < negThreshold || silenceRun > 0 {
      silenceRun += 1
    }

    guard silenceRun >= minSilence else { return nil }

    speaking = false
    speechRun = 0

    return .end
  }
}
