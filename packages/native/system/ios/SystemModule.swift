import ExpoModulesCore
import UserNotifications

public final class SystemModule: Module {
  private static let triggerEvent = "onTrigger"

  public func definition() -> ModuleDefinition {
    // Must match requireNativeModule in src/system.ts.
    Name("NativeSystem")

    Events(Self.triggerEvent)

    Constant("appName") { Self.appName() }

    OnStartObserving(Self.triggerEvent) {
      TriggerInbox.shared.attach(ObjectIdentifier(self)) { [weak self] trigger in
        self?.sendEvent(Self.triggerEvent, trigger)
      }
    }

    OnStopObserving(Self.triggerEvent) {
      TriggerInbox.shared.detach(ObjectIdentifier(self))
    }

    OnDestroy {
      if TriggerInbox.shared.detach(ObjectIdentifier(self)) { TriggerInbox.shared.setBackgroundReady(false) }
    }

    AsyncFunction("drainTriggers") {
      TriggerInbox.shared.drain()
    }

    AsyncFunction("setBackgroundReady") { (ready: Bool) in
      TriggerInbox.shared.setBackgroundReady(ready)
    }

    AsyncFunction("requestNotificationPermission") { () async throws -> Bool in
      try await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])
    }

    AsyncFunction("armKeepAlive") { (plan: KeepAlivePlan) async -> Bool in
      let (title, body, delay, refresh) = (plan.title, plan.body, plan.delaySeconds, plan.refreshSeconds)

      return await KeepAliveScheduler.shared.arm(title: title, body: body, delay: delay, refresh: refresh)
    }

    AsyncFunction("disarmKeepAlive") { () async in
      await KeepAliveScheduler.shared.disarm()
    }
  }

  private static func appName() -> String {
    let info = Bundle.main.infoDictionary

    return info?["CFBundleDisplayName"] as? String ?? info?["CFBundleName"] as? String ?? ""
  }
}
