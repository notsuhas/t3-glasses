import Foundation

// A voice file is 510 rows of 256 little-endian floats; the row is picked by token count.
struct VoiceStyles {
  private static let rows = 510

  private static let width = 256

  private let values: [Float]

  init(uri: String) throws {
    guard let url = URL(string: uri) else { throw ModelError("Invalid voice location.") }

    let data = try Data(contentsOf: url)

    guard data.count == Self.rows * Self.width * MemoryLayout<Float>.size
    else { throw ModelError("The voice file is the wrong size.") }

    values = data.withUnsafeBytes { Array($0.bindMemory(to: Float.self)) }
  }

  func style(tokens: Int) -> [Float] {
    let row = min(max(tokens, 0), Self.rows - 1)

    return Array(values[row * Self.width ..< (row + 1) * Self.width])
  }
}
