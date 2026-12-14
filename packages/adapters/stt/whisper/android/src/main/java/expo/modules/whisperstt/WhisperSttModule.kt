package expo.modules.whisperstt

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.nativeaudio.host.PcmHost

class WhisperSttModule : Module() {
    private var activeId: String? = null

    override fun definition() =
        ModuleDefinition {
            Name("WhisperStt")

            AsyncFunction("start") { id: String ->
                synchronized(this@WhisperSttModule) {
                    activeId?.let { PcmHost.unregister(it) }
                    activeId = id

                    PcmHost.register(UtteranceBatcher(id))
                }
            }

            AsyncFunction("stop") { id: String -> stop(id) }

            OnDestroy { stop() }
        }

    @Synchronized
    private fun stop(id: String? = null) {
        val current = activeId ?: return

        if (id != null && id != current) return

        PcmHost.unregister(current)
        activeId = null
    }
}
