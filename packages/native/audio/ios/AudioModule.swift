import ExpoModulesCore

// Closures are `async` so each call hops to the main actor that owns the audio session.
public final class AudioModule: Module {
  private let forwarder = JsPcmForwarder()

  // swiftlint:disable:next function_body_length - Expo's module DSL is one declaration
  public func definition() -> ModuleDefinition {
    Name("NativeAudio")

    Events(AudioEvent.all)

    OnCreate {
      AudioEmitter.shared.attach(ObjectIdentifier(self)) { [weak self] name, body in
        self?.sendEvent(name, body)
      }
      PcmHost.shared.register(self.forwarder, enabled: false)

      Task { @MainActor in SessionObserver.shared.start() }
    }

    OnDestroy {
      PcmHost.shared.unregister(self.forwarder)

      guard AudioEmitter.shared.detach(ObjectIdentifier(self)) else { return }

      Task { @MainActor in
        SessionObserver.shared.stop()
        PlaybackController.shared.stop(reason: "stopped")
        CaptureController.shared.stop()
      }
    }

    AsyncFunction("requestMicPermission") { () async in
      await AudioSessionController.shared.requestPermission()
    }

    AsyncFunction("startCapture") { (options: CaptureOptions) async throws in
      try await CaptureController.shared.start(options)
    }

    AsyncFunction("stopCapture") { () async in
      await CaptureController.shared.stop()
    }

    AsyncFunction("getCaptureState") { () async in
      await CaptureController.shared.isRunning ? "running" : "stopped"
    }

    AsyncFunction("getRoute") { () async in
      await AudioSessionController.shared.route()
    }

    AsyncFunction("setJsPcmEnabled") { (enabled: Bool) in
      try PcmHost.shared.setEnabled(JsPcmForwarder.id, enabled)
    }

    AsyncFunction("listPlugins") {
      PcmHost.shared.plugins()
    }

    AsyncFunction("setPluginEnabled") { (pluginId: String, enabled: Bool) in
      try PcmHost.shared.setEnabled(pluginId, enabled)
    }

    AsyncFunction("play") { (chunk: PlaybackChunk) async throws in
      let buffer = try chunk.buffer()

      try await PlaybackController.shared.enqueue(buffer, utteranceId: chunk.utteranceId)
    }

    AsyncFunction("finishUtterance") { (utteranceId: String) async in
      await PlaybackController.shared.finish(utteranceId)
    }

    AsyncFunction("stopPlayback") { () async in
      await PlaybackController.shared.stop(reason: "stopped")
    }

    AsyncFunction("signalBargeIn") { (source: String) in
      PcmHost.shared.signalBargeIn(source: source)
    }

    AsyncFunction("deactivate") { () async in
      await AudioSessionController.shared.deactivate()
    }
  }
}
