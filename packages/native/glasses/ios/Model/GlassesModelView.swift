import ExpoModulesCore
import RealityKit
import UIKit

// The paired glasses as a real 3D model: drag to turn them, and they settle into a slow idle spin.
final class GlassesModelView: ExpoView {
  private let arView = ARView(frame: .zero, cameraMode: .nonAR, automaticallyConfigureSession: false)
  private let pivot = Entity()
  private let camera = PerspectiveCamera()
  private var spin = ModelSpin()
  private var link: CADisplayLink?
  private var lastFrame: CFTimeInterval = 0

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)

    arView.environment.background = .color(.clear)
    arView.backgroundColor = .clear
    arView.isOpaque = false
    arView.alpha = 0
    arView.renderOptions = [.disableMotionBlur, .disableDepthOfField, .disableGroundingShadows]
    addSubview(arView)

    let anchor = AnchorEntity(world: .zero)

    anchor.addChild(pivot)
    anchor.addChild(camera)
    anchor.addChild(ModelLights.key())
    anchor.addChild(ModelLights.rim())
    arView.scene.addAnchor(anchor)

    addGestureRecognizer(UIPanGestureRecognizer(target: self, action: #selector(drag)))
    accessibilityElementsHidden = true

    Task { await load() }
  }

  // Vertical drags belong to the page scroll.
  override func gestureRecognizerShouldBegin(_ gesture: UIGestureRecognizer) -> Bool {
    guard let pan = gesture as? UIPanGestureRecognizer else { return true }

    let velocity = pan.velocity(in: self)

    return abs(velocity.x) > abs(velocity.y)
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    arView.frame = bounds
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()

    link?.invalidate()
    link = nil

    guard window != nil else { return }

    lastFrame = CACurrentMediaTime()

    let next = CADisplayLink(target: self, selector: #selector(tick))

    next.add(to: .main, forMode: .common)
    link = next
  }

  @MainActor
  private func load() async {
    guard let url = ModelAsset.url, let model = try? await Entity(contentsOf: url) else { return }

    let bounds = model.visualBounds(relativeTo: nil)
    let width = max(bounds.extents.x, 0.001)
    let scale = ModelSpin.width / width

    model.scale = SIMD3(repeating: scale)
    model.position = -bounds.center * scale
    pivot.addChild(model)

    camera.camera.fieldOfViewInDegrees = 28
    camera.position = [0, 0, ModelSpin.distance]
    apply()

    UIView.animate(withDuration: 0.35, delay: 0, options: .curveEaseOut) { self.arView.alpha = 1 }
  }

  @objc private func drag(_ gesture: UIPanGestureRecognizer) {
    let travel = gesture.translation(in: self)

    gesture.setTranslation(.zero, in: self)
    spin.drag(
      dx: Float(travel.x / max(bounds.width, 1)),
      dy: Float(travel.y / max(bounds.height, 1)),
      ended: gesture.state == .ended || gesture.state == .cancelled
    )
    apply()
  }

  @objc private func tick(_ link: CADisplayLink) {
    let now = link.timestamp
    let delta = Float(min(now - lastFrame, 0.05))

    lastFrame = now
    spin.advance(by: delta, idle: !UIAccessibility.isReduceMotionEnabled)
    apply()
  }

  private func apply() {
    pivot.orientation = spin.orientation
  }
}
