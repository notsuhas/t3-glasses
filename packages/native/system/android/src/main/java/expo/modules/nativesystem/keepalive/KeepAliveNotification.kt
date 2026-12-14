package expo.modules.nativesystem.keepalive

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

internal object KeepAliveNotification {
    private const val ID = 4_201

    private const val CHANNEL_ID = "keep-alive"

    fun canPost(context: Context) = NotificationManagerCompat.from(context).areNotificationsEnabled()

    fun post(
        context: Context,
        text: KeepAliveText,
    ) {
        val manager = context.getSystemService(NotificationManager::class.java)

        manager.createNotificationChannel(
            NotificationChannel(CHANNEL_ID, text.channelName, NotificationManager.IMPORTANCE_HIGH),
        )

        if (!canPost(context)) return

        val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val open = PendingIntent.getActivity(context, 0, launch, PendingIntent.FLAG_IMMUTABLE)

        val notification =
            NotificationCompat
                .Builder(context, CHANNEL_ID)
                .setSmallIcon(context.applicationInfo.icon)
                .setContentTitle(text.title)
                .setContentText(text.body)
                .setContentIntent(open)
                .setAutoCancel(true)
                .build()

        manager.notify(ID, notification)
    }

    fun cancel(context: Context) {
        context.getSystemService(NotificationManager::class.java).cancel(ID)
    }
}
