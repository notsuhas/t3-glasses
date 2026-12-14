import ExpoModulesCore

public final class KokoroTtsModule: Module {
  private let synthesizer = KokoroSynthesizer()

  public func definition() -> ModuleDefinition {
    // Must match requireNativeModule in src/native.ts.
    Name("KokoroTts")

    AsyncFunction("load") { (modelUri: String) async throws in
      try await self.synthesizer.load(modelUri: modelUri)
    }

    AsyncFunction("synthesize") { (request: SynthesisRequest) async throws in
      try await self.synthesizer.synthesize(request)
    }

    Function("cancel") { (utteranceId: String) in
      self.synthesizer.cancel(utteranceId)
    }
  }
}
