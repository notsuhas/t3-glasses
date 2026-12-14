import AVFoundation

@MainActor
final class CaptureController {
  static let shared = CaptureController()

  private var options: CaptureOptions?

  private var tapInstalled = false

  var isRunning: Bool { options != nil }

  func start(_ options: CaptureOptions) throws -> [String: Any?] {
    guard AudioSessionController.shared.hasPermission else { throw AudioError.micPermissionDenied }

    removeTap()
    self.options = options

    do {
      try AudioSessionController.shared.setCapture(options.source)
      try run(options)
    } catch {
      stop()

      throw error
    }

    emitState()

    return AudioSessionController.shared.route()
  }

  func stop() {
    removeTap()
    options = nil
    try? AudioSessionController.shared.setCapture(nil)
    PcmHost.shared.captureStopped()
    emitState()
    AudioEngineHost.shared.stopIfIdle()
  }

  // Returns false when capture was wanted but could not restart, e.g. from the background.
  func resume() -> Bool {
    guard let options else { return true }

    removeTap()

    do {
      try AudioSessionController.shared.reapply()
      try run(options)

      return true
    } catch {
      return false
    }
  }

  private func run(_ options: CaptureOptions) throws {
    let engine = AudioEngineHost.shared.engine
    let input = engine.inputNode

    if input.isVoiceProcessingEnabled != options.voiceProcessing {
      engine.stop()

      try input.setVoiceProcessingEnabled(options.voiceProcessing)
    }

    let format = input.outputFormat(forBus: 0)

    guard format.sampleRate > 0, let converter = PcmConverter(from: format) else {
      throw AudioError.invalid("The microphone has no usable format.")
    }

    let meter = LevelMeter(source: options.source.rawValue)
    let source = options.source.rawValue

    input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, time in
      guard let converted = converter.convert(buffer) else { return }

      let frame = PcmFrame(buffer: converted, hostTime: time.hostTime, source: source)

      meter.add(frame)
      PcmHost.shared.deliver(frame)
    }

    tapInstalled = true

    try AudioEngineHost.shared.start()
  }

  private func removeTap() {
    guard tapInstalled else { return }

    AudioEngineHost.shared.engine.inputNode.removeTap(onBus: 0)
    tapInstalled = false
  }

  private func emitState() {
    AudioEmitter.shared.emit(AudioEvent.captureState, [
      "state": isRunning ? "running" : "stopped",
      "source": options?.source.rawValue,
    ])
  }
}
