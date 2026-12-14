import ExpoModulesCore

struct VadConfig: Record {
  @Field var threshold: Double = 0.5

  @Field var negThreshold: Double = 0.35

  @Field var minSpeechChunks: Int = 8

  @Field var minSilenceChunks: Int = 22

  func gate() -> SpeechGate {
    SpeechGate(
      threshold: Float(threshold),
      negThreshold: Float(negThreshold),
      minSpeech: minSpeechChunks,
      minSilence: minSilenceChunks
    )
  }
}
