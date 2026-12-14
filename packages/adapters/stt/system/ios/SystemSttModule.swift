import ExpoModulesCore

public final class SystemSttModule: Module {
  private let controller = RecognitionController()

  public func definition() -> ModuleDefinition {
    Name("SystemStt")

    Events("onTranscript", "onEnd", "onError")

    AsyncFunction("start") { (id: String, language: String) async throws in
      try await self.controller.start(id: id, language: language) { [weak self] name, body in
        self?.sendEvent(name, body)
      }
    }

    AsyncFunction("stop") { (id: String) async in
      await self.controller.stop(id: id)
    }

    OnDestroy { [controller] in
      Task { @MainActor in controller.stop() }
    }
  }
}
