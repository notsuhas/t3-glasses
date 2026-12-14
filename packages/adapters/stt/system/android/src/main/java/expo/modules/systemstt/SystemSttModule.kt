package expo.modules.systemstt

import android.os.Handler
import android.os.Looper
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class SystemSttModule : Module() {
    private var session: RecognitionSession? = null

    override fun definition() =
        ModuleDefinition {
            Name("SystemStt")

            Events("onTranscript", "onEnd", "onError")

            AsyncFunction("start") Coroutine { id: String, language: String ->
                withContext(Dispatchers.Main.immediate) {
                    check(session == null) { "Speech recognition is already active." }

                    val context = checkNotNull(appContext.reactContext)

                    val next =
                        RecognitionSession(context, id, language) { name, data ->
                            if (name != "onTranscript") session = null

                            sendEvent(name, data)
                        }

                    session = next
                    next.start()
                }
            }

            AsyncFunction("stop") Coroutine { id: String ->
                withContext(Dispatchers.Main.immediate) {
                    if (session?.id == id) stop()
                }
            }

            OnDestroy {
                Handler(Looper.getMainLooper()).post { stop() }
            }
        }

    private fun stop() {
        session?.close()
        session = null
    }
}
