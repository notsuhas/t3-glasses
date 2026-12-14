import ExpoModulesCore

public final class SystemTtsModule: Module {
  private let synthesizer = SystemSynthesizer()

  public func definition() -> ModuleDefinition {
    Name("SystemTts")

    Events("onError")

    AsyncFunction("voices") { () async in
      await self.synthesizer.voices()
    }

    AsyncFunction("start") { (
      id: String,
      text: String,
      language: String,
      voiceId: String?,
      speed: Double
    ) async in
      let options = VoiceOptions(language: language, voiceId: voiceId, speed: speed)

      await self.synthesizer.start(id: id, text: text, options: options) {
        [weak self] in
        self?.sendEvent("onError", ["id": id])
      }
    }

    AsyncFunction("stop") { (id: String) async in
      await self.synthesizer.stop(id: id)
    }

    AsyncFunction("release") { (id: String) async in
      await self.synthesizer.release(id: id)
    }

    OnDestroy { [synthesizer] in
      Task { @MainActor in synthesizer.stop() }
    }
  }
}
