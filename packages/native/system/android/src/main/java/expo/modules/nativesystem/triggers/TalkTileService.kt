package expo.modules.nativesystem.triggers

import android.app.PendingIntent
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

class TalkTileService : TileService() {
    override fun onStartListening() {
        super.onStartListening()

        qsTile?.apply {
            state = Tile.STATE_INACTIVE
            updateTile()
        }
    }

    override fun onClick() {
        super.onClick()

        val intent = TriggerIntents.launch(this, TriggerIntents.TALK) ?: return

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val flags = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT

            startActivityAndCollapse(PendingIntent.getActivity(this, 0, intent, flags))
        } else {
            // The PendingIntent overload only exists from API 34; this is the sole launch path below it.
            @Suppress("DEPRECATION")
            startActivityAndCollapse(intent)
        }
    }
}
