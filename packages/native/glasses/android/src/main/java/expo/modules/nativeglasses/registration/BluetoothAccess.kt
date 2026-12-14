package expo.modules.nativeglasses.registration

import android.Manifest
import android.os.Build
import expo.modules.interfaces.permissions.Permissions
import expo.modules.interfaces.permissions.PermissionsStatus
import expo.modules.nativeglasses.support.GlassesException
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume

// DAT needs the Bluetooth runtime grant (Android 12+) before it initializes.
internal object BluetoothAccess {
    suspend fun require(permissions: Permissions?) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return

        val manager = permissions ?: throw GlassesException.invalid("Expo permissions are unavailable.")

        val granted =
            suspendCancellableCoroutine { continuation ->
                manager.askForPermissions(
                    { result ->
                        continuation.resume(result[PERMISSION]?.status == PermissionsStatus.GRANTED)
                    },
                    PERMISSION,
                )
            }

        if (!granted) throw GlassesException("bluetoothDenied", "Bluetooth permission is denied.")
    }

    private const val PERMISSION = Manifest.permission.BLUETOOTH_CONNECT
}
