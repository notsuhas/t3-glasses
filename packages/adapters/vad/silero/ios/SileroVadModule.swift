import ExpoModulesCore
import NativeAudio

public final class SileroVadModule: Module {
  private let consumer = VadConsumer()

  public func definition() -> ModuleDefinition {
    // Must match requireNativeModule in src/native.ts.
    Name("SileroVad")

    OnCreate {
      PcmHost.shared.register(self.consumer, enabled: false)
    }

    OnDestroy {
      PcmHost.shared.unregister(pluginId: VadConsumer.id)
      self.consumer.unload()
    }

    AsyncFunction("load") { (config: VadConfig) in
      try self.consumer.load(config.gate(), model: SileroModel.bundled)
    }

    AsyncFunction("unload") {
      self.consumer.unload()
    }
  }
}
