import Foundation
import MWDATCore

@MainActor
final class RegistrationController {
  static let shared = RegistrationController()

  private(set) var isConfigured = false

  private var stateToken: (any AnyListenerToken)?

  private var pendingUrls: [URL] = []

  private var requests: [String: RegistrationRequest] = [:]

  func configure() throws {
    guard !isConfigured else { return }

    do {
      try Wearables.configure()
    } catch WearablesError.alreadyConfigured {
      // The host app configured DAT first; reuse it.
    }

    isConfigured = true

    stateToken = Wearables.shared.addRegistrationStateListener { state in
      Task { @MainActor in
        GlassesEmitter.shared.emit(
          GlassesEvent.registrationState,
          ["state": SessionNames.registration(state)]
        )
      }
    }

    DeviceObserver.shared.start()

    let queued = pendingUrls

    pendingUrls.removeAll()

    Task { @MainActor in
      for url in queued {
        _ = await RegistrationController.shared.handle(url)
      }
    }
  }

  func requireConfigured() throws {
    guard isConfigured else { throw GlassesError.notConfigured }
  }

  func state() throws -> String {
    try requireConfigured()

    return SessionNames.registration(Wearables.shared.registrationState)
  }

  func handle(_ url: URL) async -> Bool {
    guard isConfigured else {
      guard Self.isOurs(url) else { return false }

      pendingUrls.append(url)

      return true
    }

    let handled = try? await Wearables.shared.handleUrl(url) { request in
      Task { @MainActor in RegistrationController.shared.receive(request) }
    }

    return handled ?? false
  }

  func startRegistration() async throws {
    try requireConfigured()

    try await Wearables.shared.startRegistration()
  }

  func startUnregistration() async throws {
    try requireConfigured()

    try await Wearables.shared.startUnregistration()
  }

  func pendingRequests() -> [[String: Any?]] {
    requests.values.map(Self.serialize)
  }

  func respond(_ requestId: String, accept: Bool, returnToMetaAI: Bool) async throws {
    guard let request = requests.removeValue(forKey: requestId) else {
      throw GlassesError.invalid("Unknown or already answered registration request.")
    }

    if accept {
      try await request.continueRegistration()
    } else {
      try await request.cancelRegistration(returnToMetaAI: returnToMetaAI)
    }
  }

  func permission(_ permission: GlassesPermission, request: Bool) async throws -> String {
    try requireConfigured()

    if request {
      return try await SessionNames.permission(Wearables.shared.requestPermission(permission.dat))
    }

    return try await SessionNames.permission(Wearables.shared.checkPermissionStatus(permission.dat))
  }

  private func receive(_ request: RegistrationRequest) {
    // flowID is stable when the URL arrives through both the delegate and the module.
    guard requests[request.flowID] == nil else { return }

    requests[request.flowID] = request
    GlassesEmitter.shared.emit(GlassesEvent.registrationRequest, Self.serialize(request))
  }

  private static func serialize(_ request: RegistrationRequest) -> [String: Any?] {
    ["requestId": request.flowID, "protocolVersion": request.protocolVersion]
  }

  private static func isOurs(_ url: URL) -> Bool {
    let config = Bundle.main.object(forInfoDictionaryKey: "MWDAT") as? [String: Any]
    let scheme = (config?["AppLinkURLScheme"] as? String).flatMap { URL(string: $0)?.scheme }

    return scheme != nil && url.scheme == scheme
  }
}
