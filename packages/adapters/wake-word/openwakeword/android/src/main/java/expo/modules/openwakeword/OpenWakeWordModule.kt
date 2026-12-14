package expo.modules.openwakeword

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.nativeaudio.host.PcmHost

class OpenWakeWordModule : Module() {
    private val consumer = WakeWordConsumer()

    override fun definition() =
        ModuleDefinition {
            // Must match requireNativeModule in src/native.ts.
            Name("OpenWakeWord")

            OnCreate { PcmHost.register(consumer, enabled = false) }

            OnDestroy {
                PcmHost.unregister(WakeWordConsumer.ID)
                consumer.unload()
            }

            AsyncFunction("load") { config: WakeConfig ->
                consumer.load(config.pipeline(), config.threshold.toFloat(), config.refractoryFrames)
            }

            AsyncFunction("unload") { consumer.unload() }
        }
}
