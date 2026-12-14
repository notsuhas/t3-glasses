import ExpoModulesCore
import NativeAudio

public final class OpenWakeWordModule: Module {
  private let consumer = WakeWordConsumer()

  public func definition() -> ModuleDefinition {
    // Must match requireNativeModule in src/native.ts.
    Name("OpenWakeWord")

    OnCreate {
      PcmHost.shared.register(self.consumer, enabled: false)
    }

    OnDestroy {
      PcmHost.shared.unregister(pluginId: WakeWordConsumer.id)
      self.consumer.unload()
    }

    AsyncFunction("load") { (config: WakeConfig) in
      try self.consumer.load(
        config.pipeline(),
        threshold: Float(config.threshold),
        refractory: config.refractoryFrames
      )
    }

    AsyncFunction("unload") {
      self.consumer.unload()
    }
  }
}
