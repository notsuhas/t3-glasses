package expo.modules.nativeglasses.support

import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.withContext

// DAT flows are collected here so every controller stays on the main thread, like iOS's @MainActor.
internal val glassesScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)

internal suspend fun <T> onMain(block: suspend () -> T): T =
    withContext(Dispatchers.Main.immediate) {
        block()
    }

internal fun List<Job>.cancelAll() = forEach { it.cancel() }
