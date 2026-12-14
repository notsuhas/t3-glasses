package expo.modules.nativeaudio.capture

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import androidx.core.app.NotificationCompat
import expo.modules.nativeaudio.R

internal object CaptureNotification {
    const val ID = 4_101

    private const val CHANNEL_ID = "native-audio-capture"

    fun build(context: Context): Notification {
        val channel =
            NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.native_audio_capture_channel),
                NotificationManager.IMPORTANCE_LOW,
            )

        context.getSystemService(NotificationManager::class.java).createNotificationChannel(channel)

        return NotificationCompat
            .Builder(context, CHANNEL_ID)
            .setSmallIcon(context.applicationInfo.icon)
            .setContentTitle(context.getString(R.string.native_audio_capture_title))
            .setContentText(context.getString(R.string.native_audio_capture_text))
            .setOngoing(true)
            .setSilent(true)
            .build()
    }
}
