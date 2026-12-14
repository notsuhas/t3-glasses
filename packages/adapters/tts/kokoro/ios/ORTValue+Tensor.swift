import Foundation
import onnxruntime_objc

extension ORTValue {
  static func floats(_ values: [Float], shape: [Int]) throws -> ORTValue {
    try tensor(values, type: .float, shape: shape)
  }

  static func int64s(_ values: [Int64], shape: [Int]) throws -> ORTValue {
    try tensor(values, type: .int64, shape: shape)
  }

  func floats() throws -> [Float] {
    let data = try tensorData()
    let count = data.length / MemoryLayout<Float>.size

    return Array(UnsafeBufferPointer(start: data.bytes.assumingMemoryBound(to: Float.self), count: count))
  }

  private static func tensor(
    _ values: [some Any],
    type: ORTTensorElementDataType,
    shape: [Int]
  ) throws -> ORTValue {
    let data = values.withUnsafeBytes { NSMutableData(bytes: $0.baseAddress, length: $0.count) }

    return try ORTValue(tensorData: data, elementType: type, shape: shape.map { NSNumber(value: $0) })
  }
}
