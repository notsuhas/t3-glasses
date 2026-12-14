package expo.modules.nativeaudio.support

import android.content.Context
import android.media.AudioManager
import android.os.Handler
import android.os.Looper
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

// Controllers are main-thread only, like iOS's @MainActor; audio threads post back through mainHandler.
internal object AudioRuntime {
    val mainHandler = Handler(Looper.getMainLooper())

    lateinit var context: Context
        private set

    val manager: AudioManager
        get() = context.getSystemService(AudioManager::class.java)

    fun attach(context: Context) {
        this.context = context.applicationContext
    }
}

internal suspend fun <T> onMain(block: suspend () -> T): T =
    withContext(Dispatchers.Main.immediate) {
        block()
    }
