package expo.modules.kokorotts

import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class KokoroTtsModule : Module() {
    private val synthesizer = KokoroSynthesizer()

    override fun definition() =
        ModuleDefinition {
            // Must match requireNativeModule in src/native.ts.
            Name("KokoroTts")

            AsyncFunction("load") Coroutine { modelUri: String -> synthesizer.load(modelUri) }

            AsyncFunction("synthesize") Coroutine
                { request: SynthesisRequest -> synthesizer.synthesize(request) }

            Function("cancel") { utteranceId: String -> synthesizer.cancel(utteranceId) }
        }
}
