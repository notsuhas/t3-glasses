package expo.modules.nativesystem

import android.Manifest
import android.content.Context
import android.os.Build
import expo.modules.interfaces.permissions.PermissionsStatus
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.nativesystem.keepalive.KeepAliveNotification
import expo.modules.nativesystem.keepalive.KeepAlivePlan
import expo.modules.nativesystem.keepalive.KeepAliveScheduler
import expo.modules.nativesystem.triggers.TriggerInbox
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume

class SystemModule : Module() {
    private val context: Context
        get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

    // Expo overloads Coroutine by arity, so an empty "->" is required, not redundant.
    @Suppress("ktlint:standard:function-literal")
    override fun definition() =
        ModuleDefinition {
            // Must match requireNativeModule in src/system.ts.
            Name("NativeSystem")

            Events(TRIGGER_EVENT)

            Constant("appName") { context.applicationInfo.loadLabel(context.packageManager).toString() }

            OnStartObserving(TRIGGER_EVENT) { TriggerInbox.attach { sendEvent(TRIGGER_EVENT, it) } }

            OnStopObserving(TRIGGER_EVENT) { TriggerInbox.detach() }

            OnDestroy { TriggerInbox.detach() }

            AsyncFunction("drainTriggers") { -> TriggerInbox.drain() }

            // Shortcuts and the tile always open the activity, so there is nothing to skip.
            AsyncFunction("setBackgroundReady") { _: Boolean -> }

            AsyncFunction("requestNotificationPermission") Coroutine { -> requestNotificationPermission() }

            AsyncFunction("armKeepAlive") { plan: KeepAlivePlan -> KeepAliveScheduler.arm(context, plan) }
                .runOnQueue(Queues.MAIN)

            AsyncFunction("disarmKeepAlive") { -> KeepAliveScheduler.disarm(context) }
                .runOnQueue(Queues.MAIN)
        }

    private suspend fun requestNotificationPermission(): Boolean {
        val permissions = appContext.permissions

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || permissions == null) {
            return KeepAliveNotification.canPost(context)
        }

        return suspendCancellableCoroutine { continuation ->
            permissions.askForPermissions(
                { result -> continuation.resume(result[NOTIFICATIONS]?.status == PermissionsStatus.GRANTED) },
                NOTIFICATIONS,
            )
        }
    }

    private companion object {
        const val TRIGGER_EVENT = "onTrigger"

        const val NOTIFICATIONS = Manifest.permission.POST_NOTIFICATIONS
    }
}
