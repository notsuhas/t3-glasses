import Foundation

enum AudioError: LocalizedError {
  case micPermissionDenied

  case noGlassesInput

  case invalid(String)

  var errorDescription: String? {
    switch self {
    case .micPermissionDenied: "Microphone permission is denied."
    case .noGlassesInput: "The glasses microphone (HFP) is not available."
    case let .invalid(reason): reason
    }
  }
}
