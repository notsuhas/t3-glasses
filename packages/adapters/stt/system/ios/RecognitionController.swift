import AVFoundation
import NativeAudio
import Speech

final class RecognitionController {
  private var active: (id: String, task: Task<Void, Never>)?

  @MainActor
  func start(
    id: String,
    language: String,
    emit: @escaping @MainActor (String, [String: String]) -> Void
  ) throws {
    guard active == nil else { throw RecognitionFailure.busy }

    let task = Task {
      do {
        try await recognize(id: id, language: language) { result in
          let text = String(result.text.characters)

          if !text.isEmpty, !Task.isCancelled {
            emit("onTranscript", ["id": id, "kind": result.isFinal ? "final" : "partial", "text": text])
          }
        }

        if !Task.isCancelled { emit("onEnd", ["id": id]) }
      } catch {
        if !Task.isCancelled { emit("onError", ["id": id]) }
      }

      if active?.id == id { active = nil }
    }

    active = (id, task)
  }

  @MainActor
  func stop(id: String? = nil) {
    guard let active, id == nil || active.id == id else { return }

    self.active = nil
    active.task.cancel()
  }

  @MainActor
  private func recognize(
    id: String,
    language: String,
    report: @escaping @MainActor (SpeechTranscriber.Result) -> Void
  ) async throws {
    let transcriber = try await makeTranscriber(language: language)

    guard let hostFormat = AVAudioFormat(
      commonFormat: .pcmFormatInt16,
      sampleRate: PcmHost.sampleRate,
      channels: 1,
      interleaved: false
    ), let format = await SpeechAnalyzer.bestAvailableAudioFormat(
      compatibleWith: [transcriber],
      considering: hostFormat
    ) else { throw RecognitionFailure.unavailable }

    let analyzer = SpeechAnalyzer(modules: [transcriber])

    try await analyzer.prepareToAnalyze(in: format)
    try Task.checkCancellation()

    let (input, continuation) = AsyncThrowingStream<AnalyzerInput, Error>.makeStream(
      bufferingPolicy: .bufferingNewest(100)
    )
    let consumer = AnalyzerConsumer(id: id, format: format, continuation: continuation)

    PcmHost.shared.register(consumer)
    defer { PcmHost.shared.unregister(pluginId: consumer.pluginId) }

    try await analyze(
      analyzer,
      input: input,
      continuation: continuation,
      transcriber: transcriber,
      report: report
    )
  }

  private func makeTranscriber(language: String) async throws -> SpeechTranscriber {
    guard SpeechTranscriber.isAvailable,
          let locale = await SpeechTranscriber.supportedLocale(equivalentTo: Locale(identifier: language))
    else { throw RecognitionFailure.unavailable }

    let transcriber = SpeechTranscriber(locale: locale, preset: .progressiveTranscription)

    if let request = try await AssetInventory.assetInstallationRequest(supporting: [transcriber]) {
      try await request.downloadAndInstall()
    }

    return transcriber
  }

  @MainActor
  private func analyze(
    _ analyzer: SpeechAnalyzer,
    input: AsyncThrowingStream<AnalyzerInput, Error>,
    continuation: AsyncThrowingStream<AnalyzerInput, Error>.Continuation,
    transcriber: SpeechTranscriber,
    report: @escaping @MainActor (SpeechTranscriber.Result) -> Void
  ) async throws {
    try await withTaskCancellationHandler {
      try await withThrowingTaskGroup(of: Void.self) { group in
        group.addTask {
          do {
            if let end = try await analyzer.analyzeSequence(input) {
              try await analyzer.finalizeAndFinish(through: end)
            } else {
              await analyzer.cancelAndFinishNow()
            }
          } catch {
            await analyzer.cancelAndFinishNow()
            throw error
          }
        }

        do {
          for try await result in transcriber.results {
            report(result)
          }

          try await group.waitForAll()
        } catch {
          continuation.finish()
          await analyzer.cancelAndFinishNow()
          throw error
        }
      }
    } onCancel: {
      continuation.finish()
      Task { await analyzer.cancelAndFinishNow() }
    }
  }
}

enum RecognitionFailure: Error {
  case busy
  case unavailable
  case conversion
}
