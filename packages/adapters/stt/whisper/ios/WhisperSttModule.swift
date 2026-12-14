import ExpoModulesCore
import NativeAudio

public final class WhisperSttModule: Module {
  @MainActor private var active: UtteranceBatcher?

  public func definition() -> ModuleDefinition {
    Name("WhisperStt")

    AsyncFunction("start") { (id: String) async in
      await self.start(id)
    }

    AsyncFunction("stop") { (id: String) async in
      await self.stop(id)
    }

    OnDestroy { [weak self] in
      Task { @MainActor in
        if let id = self?.active?.pluginId { self?.stop(id) }
      }
    }
  }

  @MainActor
  private func start(_ id: String) {
    if let active { stop(active.pluginId) }

    let batcher = UtteranceBatcher(pluginId: id)

    active = batcher
    PcmHost.shared.register(batcher)
  }

  @MainActor
  private func stop(_ id: String) {
    guard let active, active.pluginId == id else { return }

    PcmHost.shared.unregister(active)
    self.active = nil
  }
}
