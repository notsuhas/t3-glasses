package expo.modules.nativeglasses.registration

import android.app.Activity
import android.content.Context
import android.content.Intent
import com.meta.wearable.dat.core.Wearables
import com.meta.wearable.dat.core.registration.RegistrationRequest
import com.meta.wearable.dat.core.types.WearablesError
import expo.modules.nativeglasses.devices.DeviceObserver
import expo.modules.nativeglasses.session.SessionNames
import expo.modules.nativeglasses.support.GlassesEmitter
import expo.modules.nativeglasses.support.GlassesEvent
import expo.modules.nativeglasses.support.GlassesException
import expo.modules.nativeglasses.support.glassesScope
import expo.modules.nativeglasses.support.orThrow
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

internal object RegistrationController {
    var isConfigured = false
        private set

    private var stateJob: Job? = null

    private val pendingIntents = mutableListOf<Intent>()

    private val requests = mutableMapOf<String, RegistrationRequest>()

    fun configure(context: Context) {
        if (isConfigured) return

        val error = Wearables.initialize(context.applicationContext).errorOrNull()

        // The host app initialized DAT first; reuse it.
        if (error != null &&
            error != WearablesError.ALREADY_INITIALIZED
        ) {
            throw GlassesException.dat(error, null)
        }

        isConfigured = true

        stateJob =
            glassesScope.launch {
                Wearables.registrationState.collect { state ->
                    GlassesEmitter.emit(
                        GlassesEvent.REGISTRATION_STATE,
                        mapOf("state" to SessionNames.registration(state)),
                    )
                }
            }

        DeviceObserver.start()

        val queued = pendingIntents.toList()

        pendingIntents.clear()
        queued.forEach { handle(it, context) }
    }

    fun requireConfigured() {
        if (!isConfigured) throw GlassesException.notConfigured()
    }

    fun state(): String {
        requireConfigured()

        return SessionNames.registration(Wearables.registrationState.value)
    }

    fun handle(
        intent: Intent,
        context: Context,
    ): Boolean {
        if (!isConfigured) {
            if (!RegistrationIntents.isOurs(intent, context)) return false

            pendingIntents.add(intent)

            return true
        }

        val handled = Wearables.handleIntent(intent) { request -> glassesScope.launch { receive(request) } }

        return handled.getOrDefault(false)
    }

    fun startRegistration(activity: Activity) {
        requireConfigured()

        Wearables.startRegistration(activity)
    }

    fun startUnregistration(activity: Activity) {
        requireConfigured()

        Wearables.startUnregistration(activity)
    }

    fun pendingRequests() = requests.values.map(::serialize)

    // Android's cancel has no return-to-Meta-AI choice, so that flag is iOS-only.
    fun respond(
        requestId: String,
        accept: Boolean,
        activity: Activity?,
    ) {
        val request =
            requests.remove(requestId)
                ?: throw GlassesException.invalid("Unknown or already answered registration request.")

        if (!accept) {
            request.cancelRegistration().orThrow()

            return
        }

        val host = activity ?: throw GlassesException.invalid("Registration needs the app in the foreground.")

        request.continueRegistration(host).orThrow()
    }

    suspend fun permission(
        permission: GlassesPermission,
        request: Boolean,
        activity: Activity?,
    ): String {
        requireConfigured()

        if (!request) {
            return SessionNames.permission(
                Wearables.checkPermissionStatus(permission.dat).orThrow(),
            )
        }

        val host =
            activity ?: throw GlassesException.invalid("Permission requests need the app in the foreground.")

        return SessionNames.permission(PermissionLauncher.request(host, permission.dat))
    }

    private fun receive(request: RegistrationRequest) {
        // flowId is stable when the same callback arrives through onNewIntent and handleUrl.
        if (requests.containsKey(request.flowId)) return

        requests[request.flowId] = request
        GlassesEmitter.emit(GlassesEvent.REGISTRATION_REQUEST, serialize(request))
    }

    private fun serialize(request: RegistrationRequest): Map<String, Any?> =
        mapOf("requestId" to request.flowId, "protocolVersion" to request.protocolVersion)
}
