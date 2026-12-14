package expo.modules.silerovad

import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.nativeaudio.host.PcmHost

class SileroVadModule : Module() {
    private val consumer = VadConsumer()

    override fun definition() =
        ModuleDefinition {
            // Must match requireNativeModule in src/native.ts.
            Name("SileroVad")

            OnCreate { PcmHost.register(consumer, enabled = false) }

            OnDestroy {
                PcmHost.unregister(VadConsumer.ID)
                consumer.unload()
            }

            AsyncFunction("load") { config: VadConfig ->
                val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()

                consumer.load(config.gate()) { SileroModel.bundled(context) }
            }

            AsyncFunction("unload") { consumer.unload() }
        }
}
