package expo.modules.nativeglasses.camera

import android.graphics.ImageFormat
import android.graphics.Rect
import android.graphics.YuvImage
import com.meta.wearable.dat.camera.types.VideoFrame
import expo.modules.nativeglasses.support.GlassesException
import java.io.ByteArrayOutputStream

// Decoded DAT frames are I420; YuvImage only encodes NV21, so interleave V and U first.
internal object YuvJpeg {
    fun copy(frame: VideoFrame): RawFrame {
        val source = frame.buffer.duplicate()
        val bytes = ByteArray(source.remaining())

        source.get(bytes)

        return RawFrame(bytes, frame.width, frame.height)
    }

    fun encode(
        frame: RawFrame,
        quality: Int,
    ): ByteArray {
        val lumaSize = frame.width * frame.height
        val chromaSize = lumaSize / 4

        if (frame.bytes.size <
            lumaSize + chromaSize * 2
        ) {
            throw GlassesException.invalid("Could not encode the frame.")
        }

        val nv21 = frame.bytes.copyOf(lumaSize + chromaSize * 2)

        for (index in 0 until chromaSize) {
            nv21[lumaSize + index * 2] = frame.bytes[lumaSize + chromaSize + index]
            nv21[lumaSize + index * 2 + 1] = frame.bytes[lumaSize + index]
        }

        val out = ByteArrayOutputStream()

        YuvImage(nv21, ImageFormat.NV21, frame.width, frame.height, null)
            .compressToJpeg(Rect(0, 0, frame.width, frame.height), quality, out)

        return out.toByteArray()
    }
}
