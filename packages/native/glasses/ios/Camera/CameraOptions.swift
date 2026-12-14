import ExpoModulesCore
import MWDATCamera

struct CameraOptions: Record {
  @Field var resolution: String = "medium"

  @Field var frameRate: Int = 15

  func configuration() throws -> StreamConfiguration {
    guard [2, 7, 15, 24, 30].contains(frameRate) else {
      throw GlassesError.invalid("Unsupported frame rate \(frameRate).")
    }

    let quality: StreamingResolution = switch resolution {
    case "low": .low
    case "high": .high
    default: .medium
    }

    return StreamConfiguration(videoCodec: .raw, resolution: quality, frameRate: UInt(frameRate))
  }
}
