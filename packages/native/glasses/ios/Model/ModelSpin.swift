import Foundation
import RealityKit

// Yaw follows the finger, keeps its momentum on release, then eases into a slow idle turn.
struct ModelSpin {
  static let width: Float = 0.3
  static let distance: Float = 0.48

  private static let idleSpeed: Float = 0.35
  private static let dragGain: Float = 4.2
  private static let friction: Float = 3.5
  private static let maxPitch: Float = 0.45
  private static let restPitch: Float = 0.12

  private(set) var yaw: Float = -0.55
  private(set) var pitch: Float = restPitch
  private var velocity: Float = 0
  private var dragging = false

  var orientation: simd_quatf {
    simd_quatf(angle: pitch, axis: [1, 0, 0]) * simd_quatf(angle: yaw, axis: [0, 1, 0])
  }

  mutating func drag(dx: Float, dy: Float, ended: Bool) {
    dragging = !ended
    yaw += dx * Self.dragGain
    pitch = min(max(pitch + dy * Self.dragGain, -Self.maxPitch), Self.maxPitch)

    if !ended { velocity = dx * Self.dragGain * 60 }
  }

  mutating func advance(by seconds: Float, idle: Bool) {
    guard !dragging else { return }

    let target = idle ? Self.idleSpeed : 0
    let blend = min(seconds * Self.friction, 1)

    velocity += (target - velocity) * blend
    yaw += velocity * seconds
    pitch += (Self.restPitch - pitch) * blend
  }
}

enum ModelAsset {
  static var url: URL? {
    let bundle = Bundle.main.url(forResource: "NativeGlassesModels", withExtension: "bundle")
      .flatMap(Bundle.init(url:))

    return bundle?.url(forResource: "GlassesModel", withExtension: "usdz")
  }
}

enum ModelLights {
  static func key() -> DirectionalLight {
    let light = DirectionalLight()

    light.light.intensity = 2400
    light.look(at: .zero, from: [0.4, 0.6, 0.8], relativeTo: nil)

    return light
  }

  static func rim() -> DirectionalLight {
    let light = DirectionalLight()

    light.light.intensity = 1600
    light.look(at: .zero, from: [-0.6, 0.3, -0.7], relativeTo: nil)

    return light
  }
}
