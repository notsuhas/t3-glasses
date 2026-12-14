package expo.modules.nativeglasses.registration

import android.app.Activity
import androidx.activity.ComponentActivity
import androidx.activity.result.ActivityResultLauncher
import com.meta.wearable.dat.core.Wearables
import com.meta.wearable.dat.core.types.Permission
import com.meta.wearable.dat.core.types.PermissionStatus
import expo.modules.nativeglasses.support.GlassesException
import kotlinx.coroutines.suspendCancellableCoroutine
import java.util.UUID
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

// DAT asks through Meta AI with an activity result; the registry lets a module launch it outside onCreate.
internal object PermissionLauncher {
    suspend fun request(
        activity: Activity,
        permission: Permission,
    ): PermissionStatus {
        val host =
            activity as? ComponentActivity
                ?: throw GlassesException.invalid("Glasses permissions need a ComponentActivity.")

        return suspendCancellableCoroutine { continuation ->
            var launcher: ActivityResultLauncher<Permission>? = null

            launcher =
                host.activityResultRegistry.register(
                    KEY_PREFIX + UUID.randomUUID(),
                    Wearables.RequestPermissionContract(),
                ) { result ->
                    launcher?.unregister()

                    if (!continuation.isActive) return@register

                    result.fold(
                        { continuation.resume(it) },
                        {
                            error,
                            cause,
                            ->
                            continuation.resumeWithException(GlassesException.dat(error, cause))
                        },
                    )
                }

            continuation.invokeOnCancellation { launcher.unregister() }
            launcher.launch(permission)
        }
    }

    private const val KEY_PREFIX = "glasses-permission-"
}
