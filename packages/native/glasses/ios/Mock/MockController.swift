import Foundation
import MWDATCore

#if DEBUG
  import MWDATMockDevice
#endif

// MockDeviceKit is debug-only; release builds reject every mock call.
@MainActor
final class MockController {
  static let shared = MockController()

  #if DEBUG
    private var glasses: [String: any MockGlasses] = [:]
  #endif

  func setEnabled(_ enabled: Bool) async throws {
    #if DEBUG
      if enabled {
        try RegistrationController.shared.configure()
        MockDeviceKit.shared.enable(config: MockDeviceKitConfig())
      } else {
        glasses.removeAll()
        await MockDeviceKit.shared.disable()
      }
    #else
      if enabled { throw GlassesError.unavailable("mock glasses in release builds") }
    #endif
  }

  // Idempotent so a JS reload reuses the paired mock instead of adding another.
  func pair() throws -> String {
    #if DEBUG
      if let id = glasses.keys.first { return id }

      let device = try MockDeviceKit.shared.pairGlasses(model: .rayBanMeta)

      glasses[device.deviceIdentifier] = device
      device.powerOn()
      device.don()

      return device.deviceIdentifier
    #else
      throw GlassesError.unavailable("mock glasses in release builds")
    #endif
  }

  func simulate(_ deviceId: String, action: String) throws {
    #if DEBUG
      guard let device = glasses[deviceId] else { throw GlassesError.invalid("Unknown mock glasses.") }

      try MockActions.run(action, on: device)
    #else
      throw GlassesError.unavailable("mock glasses in release builds")
    #endif
  }
}
