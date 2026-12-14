import Foundation
import UserNotifications

// Re-adding the request with the same id restarts its countdown, so it only fires once the process stops.
@MainActor
final class KeepAliveScheduler {
  static let shared = KeepAliveScheduler()

  private static let requestId = "keep-alive"

  private let center = UNUserNotificationCenter.current()

  private var timer: Timer?

  private var content: UNNotificationContent?

  private var delay: TimeInterval = 0

  func arm(title: String, body: String, delay: TimeInterval, refresh: TimeInterval) async -> Bool {
    let settings = await center.notificationSettings()

    guard Self.canAlert(settings.authorizationStatus) else {
      disarm()

      return false
    }

    let content = UNMutableNotificationContent()

    content.title = title
    content.body = body
    content.sound = .default

    self.content = content
    self.delay = delay
    center.removeDeliveredNotifications(withIdentifiers: [Self.requestId])

    timer?.invalidate()

    timer = Timer.scheduledTimer(withTimeInterval: refresh, repeats: true) { _ in
      MainActor.assumeIsolated { KeepAliveScheduler.shared.push() }
    }

    push()

    return true
  }

  func disarm() {
    timer?.invalidate()
    timer = nil
    content = nil
    center.removePendingNotificationRequests(withIdentifiers: [Self.requestId])
    center.removeDeliveredNotifications(withIdentifiers: [Self.requestId])
  }

  private func push() {
    guard let content else { return }

    let trigger = UNTimeIntervalNotificationTrigger(timeInterval: delay, repeats: false)

    center.add(UNNotificationRequest(identifier: Self.requestId, content: content, trigger: trigger))
  }

  private static func canAlert(_ status: UNAuthorizationStatus) -> Bool {
    switch status {
    case .authorized, .provisional, .ephemeral:
      true
    case .denied, .notDetermined:
      false
    @unknown default:
      false
    }
  }
}
