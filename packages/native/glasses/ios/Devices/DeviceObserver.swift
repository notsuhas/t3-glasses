import MWDATCore

@MainActor
final class DeviceObserver {
  static let shared = DeviceObserver()

  private var listToken: (any AnyListenerToken)?

  private var stateTokens: [DeviceIdentifier: any AnyListenerToken] = [:]

  private var donStates: [DeviceIdentifier: DonState] = [:]

  func start() {
    guard listToken == nil else { return }

    listToken = Wearables.shared.addDevicesListener { ids in
      Task { @MainActor in DeviceObserver.shared.update(ids) }
    }

    // Seed now so getDevices right after configure isn't an empty snapshot that overwrites the first event.
    update(Wearables.shared.devices)
  }

  func devices() -> [[String: Any?]] {
    stateTokens.keys.compactMap { id in
      Wearables.shared.deviceForIdentifier(id).map { DeviceNames.serialize($0) }
    }
  }

  private func update(_ ids: [DeviceIdentifier]) {
    let current = Set(ids)

    for id in stateTokens.keys where !current.contains(id) {
      cancelTokens(stateTokens.removeValue(forKey: id).map { [$0] } ?? [])
      donStates[id] = nil
    }

    for id in current where stateTokens[id] == nil {
      guard let device = Wearables.shared.deviceForIdentifier(id) else { continue }

      stateTokens[id] = device.addDeviceStateListener { state in
        Task { @MainActor in DeviceObserver.shared.changed(id, state) }
      }
    }

    GlassesEmitter.shared.emit(GlassesEvent.devices, ["devices": devices()])
  }

  private func changed(_ id: DeviceIdentifier, _ state: DeviceState) {
    let previous = donStates[id]

    donStates[id] = state.donState

    if let device = Wearables.shared.deviceForIdentifier(id) {
      GlassesEmitter.shared.emit(GlassesEvent.deviceState, DeviceNames.serialize(device, state: state))
    }

    // Known DAT issue: inputs stop after the glasses come off and go back on.
    if previous == .doffed, state.donState == .donned {
      InputsController.shared.reattach(reason: "donned")
    }
  }
}
