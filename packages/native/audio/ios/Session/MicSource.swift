import ExpoModulesCore

enum MicSource: String, Enumerable {
  case glasses

  case phone
}

struct CaptureOptions: Record {
  @Field var source: MicSource = .phone

  @Field var voiceProcessing: Bool = true
}
