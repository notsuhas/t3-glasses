package expo.modules.nativeglasses

import android.content.Context
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.nativeglasses.camera.CameraController
import expo.modules.nativeglasses.camera.CameraOptions
import expo.modules.nativeglasses.devices.DeviceObserver
import expo.modules.nativeglasses.inputs.InputsController
import expo.modules.nativeglasses.mock.MockController
import expo.modules.nativeglasses.registration.BluetoothAccess
import expo.modules.nativeglasses.registration.GlassesPermission
import expo.modules.nativeglasses.registration.RegistrationController
import expo.modules.nativeglasses.registration.RegistrationIntents
import expo.modules.nativeglasses.session.SessionController
import expo.modules.nativeglasses.speech.SpeechController
import expo.modules.nativeglasses.support.GlassesEmitter
import expo.modules.nativeglasses.support.GlassesEvent
import expo.modules.nativeglasses.support.GlassesException
import expo.modules.nativeglasses.support.glassesScope
import expo.modules.nativeglasses.support.onMain
import expo.modules.nativeglasses.voice.VoiceController
import kotlinx.coroutines.launch

// Every body hops to the main thread that owns the DAT controllers.
class GlassesModule : Module() {
    private val context: Context
        get() = appContext.reactContext ?: throw GlassesException.invalid("The React context is gone.")

    // Expo overloads Coroutine by arity, so an empty "->" is required, not redundant.
    @Suppress("ktlint:standard:function-literal")
    override fun definition() =
        ModuleDefinition {
            // Must match requireNativeModule in src/glasses.ts.
            Name("NativeGlasses")

            Events(*GlassesEvent.all)

            OnCreate { GlassesEmitter.attach { name, body -> sendEvent(name, body) } }

            OnDestroy {
                GlassesEmitter.detach()
                glassesScope.launch {
                    VoiceController.stop()
                    SessionController.stop()
                }
            }

            OnNewIntent { intent -> glassesScope.launch { RegistrationController.handle(intent, context) } }

            AsyncFunction("configure") Coroutine { ->
                BluetoothAccess.require(appContext.permissions)
                onMain { RegistrationController.configure(context) }
            }

            AsyncFunction("handleUrl") Coroutine { url: String ->
                onMain {
                    RegistrationController.handle(
                        RegistrationIntents.forUrl(url, appContext.currentActivity),
                        context,
                    )
                }
            }

            AsyncFunction("getRegistrationState") Coroutine { -> onMain { RegistrationController.state() } }

            AsyncFunction("startRegistration") Coroutine { ->
                onMain { RegistrationController.startRegistration(appContext.throwingActivity) }
            }

            AsyncFunction("startUnregistration") Coroutine { ->
                onMain { RegistrationController.startUnregistration(appContext.throwingActivity) }
            }

            AsyncFunction("getPendingRegistrationRequests") Coroutine
                { -> onMain { RegistrationController.pendingRequests() } }

            AsyncFunction("respondToRegistrationRequest") Coroutine
                { id: String, accept: Boolean, _: Boolean ->
                    onMain { RegistrationController.respond(id, accept, appContext.currentActivity) }
                }

            AsyncFunction("getPermission") Coroutine { permission: GlassesPermission ->
                onMain { RegistrationController.permission(permission, request = false, activity = null) }
            }

            AsyncFunction("requestPermission") Coroutine { permission: GlassesPermission ->
                onMain {
                    RegistrationController.permission(
                        permission,
                        request = true,
                        activity = appContext.currentActivity,
                    )
                }
            }

            AsyncFunction("getDevices") Coroutine { -> onMain { DeviceObserver.devices() } }

            AsyncFunction("startSession") Coroutine
                { deviceId: String? -> onMain { SessionController.start(deviceId) } }

            AsyncFunction("stopSession") Coroutine { -> onMain { SessionController.stop() } }

            AsyncFunction("pauseSession") Coroutine { -> onMain { SessionController.pause() } }

            AsyncFunction("resumeSession") Coroutine { -> onMain { SessionController.resume() } }

            AsyncFunction("getSessionState") Coroutine { -> onMain { SessionController.state() } }

            AsyncFunction("warmCamera") Coroutine { options: CameraOptions ->
                onMain { CameraController.warm(options) }

                Unit
            }

            AsyncFunction("coolCamera") Coroutine { -> onMain { CameraController.cool() } }

            AsyncFunction("captureFrame") Coroutine { options: CameraOptions ->
                onMain { CameraController.captureFrame(options, context.cacheDir) }
            }

            AsyncFunction("capturePhoto") Coroutine { options: CameraOptions ->
                onMain { CameraController.capturePhoto(options, context.cacheDir) }
            }

            AsyncFunction("addInputs") Coroutine
                { sources: List<String> -> onMain { InputsController.add(sources) } }

            AsyncFunction("removeInputs") Coroutine { -> onMain { InputsController.remove() } }

            AsyncFunction("startSpeech") Coroutine { -> onMain { SpeechController.start() } }

            AsyncFunction("stopSpeech") Coroutine { -> onMain { SpeechController.stop() } }

            AsyncFunction("startVoiceInvocations") Coroutine
                { deviceId: String -> onMain { VoiceController.start(deviceId) } }

            AsyncFunction("stopVoiceInvocations") Coroutine { -> onMain { VoiceController.stop() } }

            AsyncFunction("respondToVoiceInvocation") Coroutine
                { id: String, success: Boolean, output: String? ->
                    onMain { VoiceController.respond(id, success, output) }
                }

            AsyncFunction("getPendingVoiceInvocations") Coroutine { -> onMain { VoiceController.pending() } }

            AsyncFunction("setMockEnabled") Coroutine
                { enabled: Boolean -> onMain { MockController.setEnabled(enabled, context) } }

            AsyncFunction("pairMockGlasses") Coroutine { -> onMain { MockController.pair(context) } }

            AsyncFunction("simulateMock") Coroutine { deviceId: String, action: String ->
                onMain { MockController.simulate(deviceId, action) }
            }
        }
}
