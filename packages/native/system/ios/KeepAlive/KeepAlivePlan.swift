import ExpoModulesCore

// Text arrives localized from JS; channelName is Android-only.
struct KeepAlivePlan: Record {
  @Field var title = ""

  @Field var body = ""

  @Field var delaySeconds: Double = 120

  @Field var refreshSeconds: Double = 60
}
