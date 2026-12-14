import MWDATInputs

enum InputNames {
  static let sources: [String: InputSource] = [
    "captouch": .captouch,
    "neuralBand": .neuralBand,
    "captureButton": .captureButton,
    "actionButton": .actionButton,
  ]

  static func source(_ source: InputSource) -> String {
    switch source {
    case .captouch: "captouch"
    case .neuralBand: "neuralBand"
    case .captureButton: "captureButton"
    case .actionButton: "actionButton"
    case .neuralBandDrag: "neuralBandDrag"
    case .unknown: "unknown"
    }
  }

  static func state(_ state: InputsState) -> String {
    switch state {
    case .inactive: "inactive"
    case .activating: "activating"
    case .active: "active"
    case .deactivating: "deactivating"
    @unknown default: "inactive"
    }
  }

  static func press(_ press: CapturePressType) -> String {
    switch press {
    case .shortPress: "shortPress"
    case .doublePress: "doublePress"
    case .hold: "hold"
    }
  }

  static func serialize(_ event: InputEvent) -> [String: Any?] {
    var body: [String: Any?] = [
      "source": source(event.source),
      "timestampMs": Double(event.timestampMs),
    ]

    switch event {
    case .select: body["type"] = "select"
    case .back: body["type"] = "back"
    case .button: body["type"] = "button"
    case let .nav(direction, _, _):
      body["type"] = "nav"
      body["direction"] = String(describing: direction)
    case let .capture(pressType, _, _):
      body["type"] = "capture"
      body["press"] = press(pressType)
    case .drag: body["type"] = "unknown"
    @unknown default: body["type"] = "unknown"
    }

    return body
  }
}
