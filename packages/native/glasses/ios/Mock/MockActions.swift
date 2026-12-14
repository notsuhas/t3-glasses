#if DEBUG
  import MWDATMockDevice

  enum MockActions {
    static func run(_ action: String, on device: any MockGlasses) throws {
      let services = device.services

      switch action {
      case "powerOn": device.powerOn()
      case "powerOff": device.powerOff()
      case "don": device.don()
      case "doff": device.doff()
      case "fold": device.fold()
      case "unfold": device.unfold()
      case "touchDoubleTap": services.input.select()
      case "captureShortPress": services.input.capture(pressType: .shortPress)
      case "captureDoublePress": services.input.capture(pressType: .doublePress)
      case "captureHold": services.input.capture(pressType: .hold)
      case "voiceLaunch": _ = services.voiceInvocation.simulateLaunchAppAction()
      default: throw GlassesError.invalid("Unknown mock action \(action).")
      }
    }
  }
#endif
