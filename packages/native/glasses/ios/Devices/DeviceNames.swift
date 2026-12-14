import MWDATCore

enum DeviceNames {
  static func link(_ state: LinkState) -> String {
    switch state {
    case .disconnected: "disconnected"
    case .connecting: "connecting"
    case .connected: "connected"
    }
  }

  static func don(_ state: DonState) -> String {
    switch state {
    case .unknown: "unknown"
    case .doffed: "doffed"
    case .donned: "donned"
    }
  }

  static func hinge(_ state: HingeState) -> String {
    switch state {
    case .unknown: "unknown"
    case .open: "open"
    case .closed: "closed"
    }
  }

  static func charging(_ state: ChargingState) -> String {
    switch state {
    case .unknown: "unknown"
    case .charging: "charging"
    case .notCharging: "notCharging"
    }
  }

  static func thermal(_ level: ThermalLevel) -> String {
    switch level {
    case .unknown: "unknown"
    case .none: "none"
    case .light: "light"
    case .moderate: "moderate"
    case .severe: "severe"
    case .critical: "critical"
    case .emergency: "emergency"
    case .shutdown: "shutdown"
    }
  }

  static func serialize(_ device: Device, state: DeviceState? = nil) -> [String: Any?] {
    let current = state ?? DeviceState(
      linkState: device.linkState,
      batteryLevel: device.batteryLevel,
      chargingState: device.chargingState,
      donState: device.donState,
      hingeState: device.hingeState,
      thermalLevel: device.thermalLevel
    )

    return [
      "deviceId": device.identifier,
      "name": device.name,
      "model": device.deviceType().rawValue,
      "linkState": link(current.linkState),
      "donState": don(current.donState),
      "hingeState": hinge(current.hingeState),
      "chargingState": charging(current.chargingState),
      "thermalLevel": thermal(current.thermalLevel),
      "batteryLevel": current.batteryLevel,
    ]
  }
}
