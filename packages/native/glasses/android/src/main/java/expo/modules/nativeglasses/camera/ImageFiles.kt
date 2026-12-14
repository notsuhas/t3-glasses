package expo.modules.nativeglasses.camera

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import com.meta.wearable.dat.camera.types.PhotoData
import expo.modules.nativeglasses.support.GlassesException
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.UUID

internal object ImageFiles {
    private const val JPEG_QUALITY = 85

    fun write(
        frame: RawFrame,
        dir: File,
    ) = write(YuvJpeg.encode(frame, JPEG_QUALITY), frame.width, frame.height, dir)

    fun write(
        photo: PhotoData,
        dir: File,
    ): Map<String, Any?> {
        val bitmap =
            when (photo) {
                is PhotoData.Bitmap -> photo.bitmap
                is PhotoData.HEIC -> decode(photo)
            }

        val out = ByteArrayOutputStream()

        bitmap.compress(Bitmap.CompressFormat.JPEG, JPEG_QUALITY, out)

        return write(out.toByteArray(), bitmap.width, bitmap.height, dir)
    }

    private fun decode(photo: PhotoData.HEIC): Bitmap {
        val source = photo.data.duplicate()
        val bytes = ByteArray(source.remaining())

        source.get(bytes)

        return BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
            ?: throw GlassesException.invalid("Could not decode the photo.")
    }

    private fun write(
        jpeg: ByteArray,
        width: Int,
        height: Int,
        dir: File,
    ): Map<String, Any?> {
        val file = File(dir, "glasses-look-${UUID.randomUUID()}.jpg")

        file.writeBytes(jpeg)

        return mapOf("uri" to Uri.fromFile(file).toString(), "width" to width, "height" to height)
    }
}
