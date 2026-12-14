package expo.modules.nativesystem

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.nativesystem.triggers.TriggerInbox

class SystemModule : Module() {
    override fun definition() =
        ModuleDefinition {
            // Must match requireNativeModule in src/system.ts.
            Name("NativeSystem")

            Events(TRIGGER_EVENT)

            OnStartObserving(TRIGGER_EVENT) { TriggerInbox.attach { sendEvent(TRIGGER_EVENT, it) } }

            OnStopObserving(TRIGGER_EVENT) { TriggerInbox.detach() }

            OnDestroy { TriggerInbox.detach() }

            AsyncFunction("drainTriggers") { -> TriggerInbox.drain() }

            // Shortcuts and the tile always open the activity, so there is nothing to skip.
            AsyncFunction("setBackgroundReady") { _: Boolean -> }
        }

    private companion object {
        const val TRIGGER_EVENT = "onTrigger"
    }
}
