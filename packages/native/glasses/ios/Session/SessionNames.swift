import MWDATCore

enum SessionNames {
  static func registration(_ state: RegistrationState) -> String {
    switch state {
    case .unavailable: "unavailable"
    case .available: "available"
    case .registering: "registering"
    case .registered: "registered"
    }
  }

  static func permission(_ status: PermissionStatus) -> String {
    switch status {
    case .granted: "granted"
    case .denied: "denied"
    @unknown default: "denied"
    }
  }

  static func state(_ state: DeviceSessionState) -> String {
    switch state {
    case .idle: "idle"
    case .starting: "starting"
    case .started: "started"
    case .paused: "paused"
    case .stopping: "stopping"
    case .stopped: "stopped"
    }
  }

  static func error(_ error: DeviceSessionError) -> String {
    switch error {
    case .noEligibleDevice: "noEligibleDevice"
    case .notRegistered: "notRegistered"
    case .sessionAlreadyStopped: "sessionAlreadyStopped"
    case .sessionAlreadyExists: "sessionAlreadyExists"
    case .sessionIdle: "sessionIdle"
    case .capabilityAlreadyActive: "capabilityAlreadyActive"
    case .capabilityNotFound: "capabilityNotFound"
    case .thermalCritical: "thermalCritical"
    case .thermalEmergency: "thermalEmergency"
    case .peakPowerShutdown: "peakPowerShutdown"
    case .batteryCritical: "batteryCritical"
    case .datAppOnTheGlassesUpdateRequired: "datAppOnTheGlassesUpdateRequired"
    case .dwaUnavailable: "dwaUnavailable"
    case .insufficientSDKVersion: "insufficientSDKVersion"
    case .dwaOutOfStuRange: "dwaOutOfStuRange"
    case .unexpectedError: "unexpectedError"
    @unknown default: "unexpectedError"
    }
  }
}
