package expo.modules.nativeglasses.camera

import com.meta.wearable.dat.camera.types.StreamConfiguration
import com.meta.wearable.dat.camera.types.VideoQuality
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.nativeglasses.support.GlassesException

internal class CameraOptions : Record {
    @Field
    val resolution: String = "medium"

    @Field
    val frameRate: Int = 15

    // Raw frames: the phone decodes, so a single frame converts straight to JPEG.
    fun configuration(): StreamConfiguration {
        if (frameRate !in FRAME_RATES) throw GlassesException.invalid("Unsupported frame rate $frameRate.")

        val quality =
            when (resolution) {
                "low" -> VideoQuality.LOW
                "high" -> VideoQuality.HIGH
                else -> VideoQuality.MEDIUM
            }

        return StreamConfiguration(videoQuality = quality, frameRate = frameRate, compressVideo = false)
    }

    private companion object {
        val FRAME_RATES = setOf(2, 7, 15, 24, 30)
    }
}
