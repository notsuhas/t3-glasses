import Foundation

// One-shot waiters for the next value from a DAT publisher, each with its own deadline.
@MainActor
final class Waiters<Value> {
  private var pending: [UUID: CheckedContinuation<Value, any Error>] = [:]

  var isEmpty: Bool { pending.isEmpty }

  func next(timeout: Duration, label: String) async throws -> Value {
    let id = UUID()

    return try await withCheckedThrowingContinuation { continuation in
      pending[id] = continuation

      Task { @MainActor [weak self] in
        try? await Task.sleep(for: timeout)

        self?.pending.removeValue(forKey: id)?.resume(throwing: GlassesError.timedOut(label))
      }
    }
  }

  func resolve(_ value: Value) {
    let waiting = pending.values

    pending.removeAll()

    for continuation in waiting {
      continuation.resume(returning: value)
    }
  }

  func fail(_ error: any Error) {
    let waiting = pending.values

    pending.removeAll()

    for continuation in waiting {
      continuation.resume(throwing: error)
    }
  }
}
