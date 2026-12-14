import Foundation

enum GlassesError: LocalizedError {
  case notConfigured

  case noSession

  case unavailable(String)

  case invalid(String)

  case timedOut(String)

  var errorDescription: String? {
    switch self {
    case .notConfigured: "Glasses are not configured; call configure() first."
    case .noSession: "No glasses session is running."
    case let .unavailable(capability): "The glasses did not grant \(capability)."
    case let .invalid(reason): reason
    case let .timedOut(what): "Timed out waiting for \(what)."
    }
  }
}
