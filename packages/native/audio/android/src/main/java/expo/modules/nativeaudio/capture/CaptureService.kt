package expo.modules.nativeaudio.capture

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.IBinder
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat

// Keeps the process allowed to record while backgrounded or locked, like iOS's audio background mode.
internal class CaptureService : Service() {
    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(
        intent: Intent?,
        flags: Int,
        startId: Int,
    ): Int {
        try {
            ServiceCompat.startForeground(
                this,
                CaptureNotification.ID,
                CaptureNotification.build(this),
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE,
            )
        } catch (error: RuntimeException) {
            // Android refuses a microphone service started from the background; capture still runs in the foreground.
            stopSelf()
        }

        return START_NOT_STICKY
    }

    companion object {
        fun start(context: Context) {
            try {
                ContextCompat.startForegroundService(context, Intent(context, CaptureService::class.java))
            } catch (error: IllegalStateException) {
                // Background start is not allowed; capture keeps running while the app is visible.
            }
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, CaptureService::class.java))
        }
    }
}
