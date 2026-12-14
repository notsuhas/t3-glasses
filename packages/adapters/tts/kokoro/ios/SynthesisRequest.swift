import ExpoModulesCore

struct SynthesisRequest: Record {
  @Field var utteranceId: String = ""

  @Field var chunks: [[Int]] = []

  @Field var voiceUri: String = ""

  @Field var speed: Double = 1
}
