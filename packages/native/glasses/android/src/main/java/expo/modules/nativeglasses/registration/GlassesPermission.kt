package expo.modules.nativeglasses.registration

import com.meta.wearable.dat.core.types.Permission
import expo.modules.kotlin.types.Enumerable

internal enum class GlassesPermission(
    val value: String,
) : Enumerable {
    CAMERA("camera"),

    MICROPHONE("microphone"),
    ;

    val dat: Permission
        get() =
            when (this) {
                CAMERA -> Permission.CAMERA
                MICROPHONE -> Permission.MICROPHONE
            }
}
