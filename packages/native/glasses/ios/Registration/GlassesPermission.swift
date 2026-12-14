import ExpoModulesCore
import MWDATCore

enum GlassesPermission: String, Enumerable {
  case camera

  case microphone

  var dat: Permission {
    switch self {
    case .camera: .camera
    case .microphone: .microphone
    }
  }
}
