import ExpoModulesCore

public final class SystemModule: Module {
  private static let triggerEvent = "onTrigger"

  public func definition() -> ModuleDefinition {
    // Must match requireNativeModule in src/system.ts.
    Name("NativeSystem")

    Events(Self.triggerEvent)

    OnStartObserving(Self.triggerEvent) {
      TriggerInbox.shared.attach { [weak self] trigger in self?.sendEvent(Self.triggerEvent, trigger) }
    }

    OnStopObserving(Self.triggerEvent) {
      TriggerInbox.shared.detach()
    }

    OnDestroy {
      TriggerInbox.shared.detach()
      TriggerInbox.shared.setBackgroundReady(false)
    }

    AsyncFunction("drainTriggers") {
      TriggerInbox.shared.drain()
    }

    AsyncFunction("setBackgroundReady") { (ready: Bool) in
      TriggerInbox.shared.setBackgroundReady(ready)
    }
  }
}
