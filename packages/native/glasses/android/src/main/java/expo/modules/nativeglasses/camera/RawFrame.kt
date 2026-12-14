package expo.modules.nativeglasses.camera

// A decoded frame copied out of DAT's buffer.
internal class RawFrame(
    val bytes: ByteArray,
    val width: Int,
    val height: Int,
)
