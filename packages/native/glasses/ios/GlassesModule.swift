import ExpoModulesCore
import Foundation

// Closures are `async` so each call hops to the main actor that owns the DAT controllers.
public final class GlassesModule: Module {
  // swiftlint:disable:next function_body_length - Expo's module DSL is one declaration
  public func definition() -> ModuleDefinition {
    Name("NativeGlasses")

    Events(GlassesEvent.all)

    View(GlassesModelView.self) {}

    OnCreate {
      let owner = ObjectIdentifier(self)

      Task { @MainActor [weak self] in
        GlassesEmitter.shared.attach(owner) { name, body in self?.sendEvent(name, body) }
      }
    }

    OnDestroy {
      let owner = ObjectIdentifier(self)

      Task { @MainActor in
        guard GlassesEmitter.shared.detach(owner) else { return }

        await VoiceController.shared.stop()
        SessionController.shared.stop()
      }
    }

    AsyncFunction("configure") { () async throws in
      try await RegistrationController.shared.configure()
    }

    AsyncFunction("handleUrl") { (url: String) async in
      guard let url = URL(string: url) else { return false }

      return await RegistrationController.shared.handle(url)
    }

    AsyncFunction("getRegistrationState") { () async throws in
      try await RegistrationController.shared.state()
    }

    AsyncFunction("startRegistration") { () async throws in
      try await RegistrationController.shared.startRegistration()
    }

    AsyncFunction("startUnregistration") { () async throws in
      try await RegistrationController.shared.startUnregistration()
    }

    AsyncFunction("getPendingRegistrationRequests") { () async in
      await RegistrationController.shared.pendingRequests()
    }

    AsyncFunction("respondToRegistrationRequest") { (
      id: String,
      accept: Bool,
      returnToMetaAI: Bool
    ) async throws in
      try await RegistrationController.shared.respond(id, accept: accept, returnToMetaAI: returnToMetaAI)
    }

    AsyncFunction("getPermission") { (permission: GlassesPermission) async throws in
      try await RegistrationController.shared.permission(permission, request: false)
    }

    AsyncFunction("requestPermission") { (permission: GlassesPermission) async throws in
      try await RegistrationController.shared.permission(permission, request: true)
    }

    AsyncFunction("getDevices") { () async in
      await DeviceObserver.shared.devices()
    }

    AsyncFunction("startSession") { (deviceId: String?) async throws in
      try await SessionController.shared.start(deviceId: deviceId)
    }

    AsyncFunction("stopSession") { () async in
      await SessionController.shared.stop()
    }

    AsyncFunction("pauseSession") { () async in
      await SessionController.shared.pause()
    }

    AsyncFunction("resumeSession") { () async in
      await SessionController.shared.resume()
    }

    AsyncFunction("getSessionState") { () async in
      await SessionController.shared.state()
    }

    AsyncFunction("warmCamera") { (options: CameraOptions) async throws in
      try await CameraController.shared.warm(options)
    }

    AsyncFunction("coolCamera") { () async in
      await CameraController.shared.cool()
    }

    AsyncFunction("captureFrame") { (options: CameraOptions) async throws in
      try await CameraController.shared.captureFrame(options)
    }

    AsyncFunction("capturePhoto") { (options: CameraOptions) async throws in
      try await CameraController.shared.capturePhoto(options)
    }

    AsyncFunction("addInputs") { (sources: [String]) async throws in
      try await InputsController.shared.add(sources)
    }

    AsyncFunction("removeInputs") { () async throws in
      try await InputsController.shared.remove()
    }

    AsyncFunction("startSpeech") { () async throws in
      try await SpeechController.shared.start()
    }

    AsyncFunction("stopSpeech") { () async in
      await SpeechController.shared.stop()
    }

    AsyncFunction("startVoiceInvocations") { (deviceId: String) async throws in
      try await VoiceController.shared.start(deviceId: deviceId)
    }

    AsyncFunction("stopVoiceInvocations") { () async in
      await VoiceController.shared.stop()
    }

    AsyncFunction("respondToVoiceInvocation") { (id: String, success: Bool, output: String?) async throws in
      try await VoiceController.shared.respond(id, success: success, output: output)
    }

    AsyncFunction("getPendingVoiceInvocations") { () async in
      await VoiceController.shared.pending()
    }

    AsyncFunction("setMockEnabled") { (enabled: Bool) async throws in
      try await MockController.shared.setEnabled(enabled)
    }

    AsyncFunction("pairMockGlasses") { () async throws in
      try await MockController.shared.pair()
    }

    AsyncFunction("simulateMock") { (deviceId: String, action: String) async throws in
      try await MockController.shared.simulate(deviceId, action: action)
    }
  }
}
