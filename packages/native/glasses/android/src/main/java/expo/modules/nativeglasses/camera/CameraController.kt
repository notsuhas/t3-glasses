package expo.modules.nativeglasses.camera

import com.meta.wearable.dat.camera.Camera
import com.meta.wearable.dat.camera.addCamera
import com.meta.wearable.dat.camera.removeCamera
import com.meta.wearable.dat.camera.types.CameraState
import com.meta.wearable.dat.camera.types.StreamState
import expo.modules.nativeglasses.session.SessionController
import expo.modules.nativeglasses.support.GlassesEmitter
import expo.modules.nativeglasses.support.GlassesEvent
import expo.modules.nativeglasses.support.GlassesException
import expo.modules.nativeglasses.support.cancelAll
import expo.modules.nativeglasses.support.glassesScope
import expo.modules.nativeglasses.support.orThrow
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import java.io.File

internal object CameraController {
    private const val FRAME_TIMEOUT_MS = 5_000L

    // DAT reports a failed capture after 10 s; wait a little longer than that.
    private const val PHOTO_TIMEOUT_MS = 12_000L

    private var camera: Camera? = null

    private var jobs: List<Job> = emptyList()

    // The audio module must settle the HFP route before this runs; see DESIGN §3.
    fun warm(options: CameraOptions): Camera {
        camera?.let { return it }

        val next = SessionController.require().addCamera(options.configuration()).orThrow()

        camera = next
        observe(next)

        next.stream.start().onFailure { error, cause ->
            cool()

            throw GlassesException.dat(error, cause)
        }

        return next
    }

    fun cool() {
        camera?.stop()
        SessionController.started()?.removeCamera()
        reset()
    }

    suspend fun captureFrame(
        options: CameraOptions,
        dir: File,
    ): Map<String, Any?> {
        val stream = warm(options).stream

        // Copy inside the collector: DAT may reuse the frame buffer once it returns.
        val frame =
            withTimeoutOrNull(FRAME_TIMEOUT_MS) {
                stream.videoStream
                    .filter { !it.isCompressed }
                    .map(YuvJpeg::copy)
                    .first()
            } ?: throw GlassesException.timedOut("a camera frame")

        return withContext(Dispatchers.Default) { ImageFiles.write(frame, dir) }
    }

    suspend fun capturePhoto(
        options: CameraOptions,
        dir: File,
    ): Map<String, Any?> {
        val stream = warm(options).stream

        val result =
            withTimeoutOrNull(PHOTO_TIMEOUT_MS) {
                stream.state.first { it == StreamState.STREAMING }
                stream.capturePhoto()
            } ?: throw GlassesException.timedOut("a photo")

        val photo = result.orThrow()

        return withContext(Dispatchers.Default) { ImageFiles.write(photo, dir) }
    }

    fun reset() {
        camera = null
        jobs.cancelAll()
        jobs = emptyList()
    }

    private fun observe(camera: Camera) {
        jobs =
            listOf(
                glassesScope.launch {
                    camera.state.collect { state ->
                        GlassesEmitter.emit(GlassesEvent.CAMERA_STATE, mapOf("state" to name(state)))
                    }
                },
                glassesScope.launch {
                    camera.stream.errorStream.collect { GlassesEmitter.capabilityError("camera", it) }
                },
            )
    }

    private fun name(state: CameraState) =
        when (state) {
            CameraState.STARTING -> "starting"
            CameraState.STARTED -> "started"
            CameraState.STOPPING -> "stopping"
            CameraState.STOPPED -> "stopped"
        }
}
