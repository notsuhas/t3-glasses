import MWDATCamera
import MWDATCore
import UIKit

@MainActor
final class CameraController {
  static let shared = CameraController()

  private static let frameTimeout = Duration.seconds(5)

  // DAT reports photoCaptureFailed after 10 s; wait a little longer than that.
  private static let photoTimeout = Duration.seconds(12)

  private var camera: Camera?

  private var tokens: [any AnyListenerToken] = []

  private let frames = Waiters<UIImage>()

  private let photos = Waiters<Data>()

  // The audio module must settle the HFP route before this runs; see DESIGN §3.
  func warm(_ options: CameraOptions) throws {
    guard camera == nil else { return }

    let session = try SessionController.shared.require()

    guard let camera = try session.addCamera(config: options.configuration()) else {
      throw GlassesError.unavailable("camera")
    }

    self.camera = camera
    observe(camera)
    camera.stream.start()
  }

  func cool() {
    camera?.stop()
    reset()
  }

  func captureFrame(_ options: CameraOptions) async throws -> [String: Any?] {
    try warm(options)

    let image = try await frames.next(timeout: Self.frameTimeout, label: "a camera frame")

    return try ImageFiles.write(image)
  }

  func capturePhoto(_ options: CameraOptions) async throws -> [String: Any?] {
    try warm(options)

    guard camera?.stream.capturePhoto(format: .jpeg) == true else {
      throw GlassesError.unavailable("photo capture")
    }

    let data = try await photos.next(timeout: Self.photoTimeout, label: "a photo")

    return try ImageFiles.write(data)
  }

  func reset() {
    camera = nil
    cancelTokens(tokens)
    tokens = []
    frames.fail(GlassesError.noSession)
    photos.fail(GlassesError.noSession)
  }

  private func observe(_ camera: Camera) {
    let stream = camera.stream

    tokens = [
      camera.statePublisher.listen { state in
        Task { @MainActor in
          GlassesEmitter.shared.emit(GlassesEvent.cameraState, ["state": CameraController.name(state)])
        }
      },
      stream.videoFramePublisher.listen { frame in
        Task { @MainActor in CameraController.shared.deliver(frame) }
      },
      stream.photoDataPublisher.listen { photo in
        Task { @MainActor in CameraController.shared.photos.resolve(photo.data) }
      },
      stream.errorPublisher.listen { error in
        Task { @MainActor in CameraController.shared.failed(error) }
      },
    ]
  }

  private func deliver(_ frame: VideoFrame) {
    guard !frames.isEmpty, let image = frame.makeUIImage() else { return }

    frames.resolve(image)
  }

  private func failed(_ error: StreamError) {
    frames.fail(error)
    photos.fail(error)
    GlassesEmitter.shared.capabilityError("camera", error)
  }

  private static func name(_ state: CameraState) -> String {
    switch state {
    case .starting: "starting"
    case .started: "started"
    case .stopping: "stopping"
    case .stopped: "stopped"
    }
  }
}
