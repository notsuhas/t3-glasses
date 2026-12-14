import MWDATCore
import MWDATInputs

@MainActor
final class InputsController {
  static let shared = InputsController()

  private var sources: Set<InputSource>?

  private var tokens: [any AnyListenerToken] = []

  private var events: Task<Void, Never>?

  func add(_ names: [String]) throws {
    // DAT treats an empty set as every source, which would take all buttons from Meta.
    guard !names.isEmpty else { throw GlassesError.invalid("Pass at least one input source.") }

    let selected = try Set(names.map { name in
      guard let source = InputNames.sources[name]
      else { throw GlassesError.invalid("Unknown input source \(name).") }

      return source
    })

    try detach()
    try attach(selected)
    sources = selected
  }

  func remove() throws {
    try detach()

    sources = nil
  }

  func reattach(reason: String) {
    guard let sources else { return }

    do {
      try? detach()
      try attach(sources)
      GlassesEmitter.shared.emit(GlassesEvent.inputsReattached, ["reason": reason])
    } catch {
      GlassesEmitter.shared.capabilityError("inputs", error)
    }
  }

  func reset() {
    sources = nil
    events?.cancel()
    events = nil
    cancelTokens(tokens)
    tokens = []
  }

  private func attach(_ sources: Set<InputSource>) throws {
    let session = try SessionController.shared.require()
    let configuration = InputsConfiguration(sources: sources, consumeBack: true)

    guard let inputs = try session.addInputs(configuration: configuration) else {
      throw GlassesError.unavailable("inputs")
    }

    tokens = [
      inputs.statePublisher.listen { state in
        Task { @MainActor in
          GlassesEmitter.shared.emit(GlassesEvent.inputsState, ["state": InputNames.state(state)])
        }
      },
      inputs.errorPublisher.listen { error in
        Task { @MainActor in GlassesEmitter.shared.capabilityError("inputs", error) }
      },
    ]

    events = Task { @MainActor in
      for await event in inputs.events {
        GlassesEmitter.shared.emit(GlassesEvent.input, InputNames.serialize(event))
      }
    }
  }

  private func detach() throws {
    events?.cancel()
    events = nil
    cancelTokens(tokens)
    tokens = []

    guard sources != nil, let session = try? SessionController.shared.require() else { return }

    try session.removeInputs()
  }
}
