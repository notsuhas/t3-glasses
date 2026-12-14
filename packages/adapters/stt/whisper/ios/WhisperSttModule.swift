import ExpoModulesCore
import NativeAudio

public final class WhisperSttModule: Module {
  @MainActor private var activeId: String?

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
        if let id = self?.activeId { self?.stop(id) }
      }
    }
  }

  @MainActor
  private func start(_ id: String) {
    if let activeId { stop(activeId) }

    activeId = id
    PcmHost.shared.register(UtteranceBatcher(pluginId: id))
  }

  @MainActor
  private func stop(_ id: String) {
    guard activeId == id else { return }

    PcmHost.shared.unregister(pluginId: id)
    activeId = nil
  }
}
