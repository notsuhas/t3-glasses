package expo.modules.nativeaudio

import android.Manifest
import expo.modules.interfaces.permissions.PermissionsStatus
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.nativeaudio.capture.CaptureController
import expo.modules.nativeaudio.host.JsPcmForwarder
import expo.modules.nativeaudio.host.PcmHost
import expo.modules.nativeaudio.host.signalBargeIn
import expo.modules.nativeaudio.playback.PlaybackChunk
import expo.modules.nativeaudio.playback.PlaybackController
import expo.modules.nativeaudio.session.AudioSessionController
import expo.modules.nativeaudio.session.CaptureOptions
import expo.modules.nativeaudio.session.SessionObserver
import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import expo.modules.nativeaudio.support.AudioException
import expo.modules.nativeaudio.support.AudioRuntime
import expo.modules.nativeaudio.support.onMain
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume

// Every body hops to the main thread that owns the audio controllers.
class AudioModule : Module() {
    private val forwarder = JsPcmForwarder()

    // Expo overloads Coroutine by arity, so an empty "->" is required, not redundant.
    @Suppress("ktlint:standard:function-literal")
    override fun definition() =
        ModuleDefinition {
            // Must match requireNativeModule in src/audio.ts.
            Name("NativeAudio")

            Events(*AudioEvent.all)

            OnCreate {
                AudioRuntime.attach(
                    appContext.reactContext ?: throw AudioException.invalid("The React context is gone."),
                )
                AudioEmitter.attach { name, body -> sendEvent(name, body) }
                PcmHost.register(forwarder, enabled = false)
                AudioRuntime.mainHandler.post { SessionObserver.start() }
            }

            OnDestroy {
                AudioEmitter.detach()
                PcmHost.unregister(JsPcmForwarder.ID)

                AudioRuntime.mainHandler.post {
                    SessionObserver.stop()
                    PlaybackController.stop("stopped")
                    CaptureController.stop()
                }
            }

            AsyncFunction("requestMicPermission") Coroutine { -> requestMicPermission() }

            AsyncFunction("startCapture") Coroutine
                { options: CaptureOptions -> onMain { CaptureController.start(options) } }

            AsyncFunction("stopCapture") Coroutine { -> onMain { CaptureController.stop() } }

            AsyncFunction("getCaptureState") Coroutine
                { -> onMain { if (CaptureController.isRunning) "running" else "stopped" } }

            AsyncFunction("getRoute") Coroutine { -> onMain { AudioSessionController.route() } }

            AsyncFunction(
                "setJsPcmEnabled",
            ) { enabled: Boolean -> PcmHost.setEnabled(JsPcmForwarder.ID, enabled) }

            AsyncFunction("listPlugins") { -> PcmHost.plugins() }

            AsyncFunction(
                "setPluginEnabled",
            ) { pluginId: String, enabled: Boolean -> PcmHost.setEnabled(pluginId, enabled) }

            AsyncFunction("play") Coroutine { chunk: PlaybackChunk ->
                val samples = chunk.samples()

                onMain {
                    PlaybackController.enqueue(
                        samples,
                        chunk.sampleRate,
                        chunk.channels,
                        chunk.utteranceId,
                    )
                }
            }

            AsyncFunction("finishUtterance") Coroutine
                { utteranceId: String -> onMain { PlaybackController.finish(utteranceId) } }

            AsyncFunction("stopPlayback") Coroutine { -> onMain { PlaybackController.stop("stopped") } }

            AsyncFunction("signalBargeIn") { source: String -> PcmHost.signalBargeIn(source) }

            AsyncFunction("deactivate") Coroutine { -> onMain { AudioSessionController.deactivate() } }
        }

    private suspend fun requestMicPermission(): Boolean {
        val permissions = appContext.permissions ?: return false

        return suspendCancellableCoroutine { continuation ->
            permissions.askForPermissions(
                { result -> continuation.resume(result[MIC]?.status == PermissionsStatus.GRANTED) },
                MIC,
            )
        }
    }

    private companion object {
        const val MIC = Manifest.permission.RECORD_AUDIO
    }
}
