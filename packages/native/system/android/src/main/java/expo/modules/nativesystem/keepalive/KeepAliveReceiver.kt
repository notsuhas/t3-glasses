package expo.modules.nativesystem.keepalive

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class KeepAliveReceiver : BroadcastReceiver() {
    override fun onReceive(
        context: Context,
        intent: Intent,
    ) {
        val text = KeepAliveStore.load(context) ?: return

        KeepAliveNotification.post(context, text)
    }
}
