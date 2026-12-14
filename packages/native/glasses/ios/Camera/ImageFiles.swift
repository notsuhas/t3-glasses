import Foundation
import UIKit

enum ImageFiles {
  private static let jpegQuality = 0.85

  static func write(_ image: UIImage) throws -> [String: Any?] {
    guard let data = image.jpegData(compressionQuality: jpegQuality) else {
      throw GlassesError.invalid("Could not encode the frame.")
    }

    return try write(data, width: image.size.width * image.scale, height: image.size.height * image.scale)
  }

  static func write(_ data: Data) throws -> [String: Any?] {
    let image = UIImage(data: data)

    return try write(
      data,
      width: (image?.size.width ?? 0) * (image?.scale ?? 1),
      height: (image?.size.height ?? 0) * (image?.scale ?? 1)
    )
  }

  private static func write(_ data: Data, width: CGFloat, height: CGFloat) throws -> [String: Any?] {
    let url = FileManager.default.temporaryDirectory
      .appendingPathComponent("look-\(UUID().uuidString).jpg")

    try data.write(to: url, options: .completeFileProtection)

    return ["uri": url.absoluteString, "width": Int(width), "height": Int(height)]
  }
}
