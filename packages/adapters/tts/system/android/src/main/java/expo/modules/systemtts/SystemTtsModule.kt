package expo.modules.systemtts

import android.os.Handler
import android.os.Looper
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class SystemTtsModule : Module() {
    private val controller =
        lazy {
            SystemSynthesizer(checkNotNull(appContext.reactContext)) { id ->
                sendEvent("onError", mapOf("id" to id))
            }
        }

    override fun definition() =
        ModuleDefinition {
            Name("SystemTts")

            Events("onError")

            AsyncFunction("voices") Coroutine (::voices)

            AsyncFunction("start") Coroutine
                { id: String, text: String, language: String, voice: String?, speed: Double ->
                    withContext(
                        Dispatchers.Main.immediate,
                    ) { controller.value.start(id, text, language, voice, speed) }
                }

            AsyncFunction("stop") Coroutine { id: String ->
                withContext(Dispatchers.Main.immediate) { controller.value.stop(id) }
            }

            AsyncFunction("release") Coroutine { id: String ->
                withContext(Dispatchers.Main.immediate) { controller.value.release(id) }
            }

            OnDestroy {
                Handler(Looper.getMainLooper()).post {
                    if (controller.isInitialized()) controller.value.close()
                }
            }
        }

    private suspend fun voices(): List<Map<String, String>> =
        withContext(Dispatchers.Main.immediate) { controller.value.voices() }
}
