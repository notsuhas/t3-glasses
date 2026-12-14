package expo.modules.nativeglasses.voice

import com.meta.wearable.dat.core.Wearables
import com.meta.wearable.dat.core.selectors.SpecificDeviceSelector
import com.meta.wearable.dat.core.types.DeviceIdentifier
import com.meta.wearable.dat.core.voiceinvocations.VoiceInvocationsStream
import com.meta.wearable.dat.core.voiceinvocations.startVoiceInvocationsStream
import com.meta.wearable.dat.core.voiceinvocations.types.actions.LaunchApp
import com.meta.wearable.dat.core.voiceinvocations.types.actions.ResponseHandle
import expo.modules.nativeglasses.registration.RegistrationController
import expo.modules.nativeglasses.support.GlassesEmitter
import expo.modules.nativeglasses.support.GlassesEvent
import expo.modules.nativeglasses.support.GlassesException
import expo.modules.nativeglasses.support.cancelAll
import expo.modules.nativeglasses.support.glassesScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.filterIsInstance
import kotlinx.coroutines.launch
import java.util.UUID

internal object VoiceController {
    private var stream: VoiceInvocationsStream? = null

    private var jobs: List<Job> = emptyList()

    private val handles = mutableMapOf<String, ResponseHandle>()

    private val invocations = mutableMapOf<String, Map<String, Any?>>()

    // Android's LaunchApp carries no device, so invocations report the device the stream targets.
    fun start(deviceId: String) {
        RegistrationController.requireConfigured()

        if (stream != null) return

        val selector = SpecificDeviceSelector(DeviceIdentifier(deviceId))
        val next = Wearables.startVoiceInvocationsStream(selector, Dispatchers.Default)

        jobs =
            listOf(
                glassesScope.launch {
                    next.invocations.filterIsInstance<LaunchApp>().collect { received(it, deviceId) }
                },
                glassesScope.launch {
                    next.errors.collect { GlassesEmitter.capabilityError("voice", it) }
                },
            )

        stream = next
    }

    suspend fun stop() {
        val unanswered = handles.values.toList()

        handles.clear()
        invocations.clear()
        jobs.cancelAll()
        jobs = emptyList()
        stream?.close()
        stream = null

        for (handle in unanswered) {
            handle.sendFailure(null)
        }
    }

    // Meta AI waits for exactly one answer per invocation.
    suspend fun respond(
        invocationId: String,
        success: Boolean,
        output: String?,
    ): Boolean {
        val handle =
            handles.remove(invocationId)
                ?: throw GlassesException.invalid("Unknown or already answered voice invocation.")

        invocations.remove(invocationId)

        return if (success) handle.sendSuccess(output) else handle.sendFailure(output)
    }

    fun pending() = invocations.values.toList()

    private fun received(
        launch: LaunchApp,
        deviceId: String,
    ) {
        val id = UUID.randomUUID().toString()
        val body = mapOf("invocationId" to id, "deviceId" to deviceId)

        handles[id] = launch.responseHandle
        invocations[id] = body
        GlassesEmitter.emit(GlassesEvent.VOICE_INVOCATION, body)
    }
}
