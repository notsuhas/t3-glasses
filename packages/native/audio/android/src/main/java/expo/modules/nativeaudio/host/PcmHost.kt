package expo.modules.nativeaudio.host

import expo.modules.nativeaudio.support.AudioEmitter
import expo.modules.nativeaudio.support.AudioEvent
import expo.modules.nativeaudio.support.AudioException

object PcmHost {
    const val SAMPLE_RATE = 16_000

    private class Entry(
        val consumer: PcmConsumer,
        var enabled: Boolean,
    )

    private val entries = mutableMapOf<String, Entry>()

    fun register(
        consumer: PcmConsumer,
        enabled: Boolean = true,
    ) = synchronized(entries) {
        entries[consumer.pluginId] = Entry(consumer, enabled)
    }

    fun unregister(pluginId: String) {
        synchronized(entries) { entries.remove(pluginId) }
    }

    fun emit(
        pluginId: String,
        name: String,
        body: Map<String, Any?>,
    ) {
        AudioEmitter.emit(
            AudioEvent.PLUGIN_EVENT,
            mapOf(
                "pluginId" to pluginId,
                "name" to name,
                "body" to body,
            ),
        )
    }

    internal fun setEnabled(
        pluginId: String,
        enabled: Boolean,
    ) = synchronized(entries) {
        val entry = entries[pluginId] ?: throw AudioException.invalid("Unknown PCM plugin $pluginId.")

        entry.enabled = enabled
    }

    internal fun plugins() =
        synchronized(entries) {
            entries.values.map { mapOf("pluginId" to it.consumer.pluginId, "enabled" to it.enabled) }
        }

    internal fun deliver(frame: PcmFrame) = active().forEach { it.consume(frame) }

    internal fun captureStopped() = active().forEach { it.captureDidStop() }

    private fun active() = synchronized(entries) { entries.values.filter { it.enabled }.map { it.consumer } }
}
