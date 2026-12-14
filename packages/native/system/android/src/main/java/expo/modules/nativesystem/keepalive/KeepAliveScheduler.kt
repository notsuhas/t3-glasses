package expo.modules.nativesystem.keepalive

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.os.SystemClock

// Pushes the alarm forward while the process runs; native-audio's mic service keeps it running.
internal object KeepAliveScheduler {
    private val handler = Handler(Looper.getMainLooper())

    private var refresh: Runnable? = null

    fun arm(
        context: Context,
        plan: KeepAlivePlan,
    ): Boolean {
        val app = context.applicationContext

        if (!KeepAliveNotification.canPost(app)) {
            disarm(app)

            return false
        }

        KeepAliveStore.save(app, plan.text())
        KeepAliveNotification.cancel(app)
        stopRefresh()

        val delayMs = (plan.delaySeconds * MS).toLong()
        val periodMs = (plan.refreshSeconds * MS).toLong()

        val tick =
            object : Runnable {
                override fun run() {
                    schedule(app, delayMs)
                    handler.postDelayed(this, periodMs)
                }
            }

        refresh = tick
        tick.run()

        return true
    }

    fun disarm(context: Context) {
        val app = context.applicationContext

        stopRefresh()
        app.getSystemService(AlarmManager::class.java).cancel(alarm(app))
        KeepAliveStore.clear(app)
        KeepAliveNotification.cancel(app)
    }

    private fun stopRefresh() {
        refresh?.let(handler::removeCallbacks)
        refresh = null
    }

    // Inexact while-idle alarms need no exact-alarm permission and still fire in Doze.
    private fun schedule(
        context: Context,
        delayMs: Long,
    ) {
        context.getSystemService(AlarmManager::class.java).setAndAllowWhileIdle(
            AlarmManager.ELAPSED_REALTIME_WAKEUP,
            SystemClock.elapsedRealtime() + delayMs,
            alarm(context),
        )
    }

    private fun alarm(context: Context): PendingIntent {
        val intent = Intent(context, KeepAliveReceiver::class.java)
        val flags = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT

        return PendingIntent.getBroadcast(context, 0, intent, flags)
    }

    private const val MS = 1000
}
