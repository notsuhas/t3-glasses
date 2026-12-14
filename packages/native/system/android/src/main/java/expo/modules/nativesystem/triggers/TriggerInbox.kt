package expo.modules.nativesystem.triggers

internal typealias TriggerSend = (Map<String, Any>) -> Unit

// Shortcuts and the tile deliver here before JS may be listening; events wait until it is.
internal object TriggerInbox {
    private const val MAX_PENDING = 8

    private val lock = Any()

    private var send: TriggerSend? = null

    private val pending = ArrayDeque<Map<String, Any>>()

    fun deliver(
        kind: String,
        atMs: Long,
    ) {
        val trigger = mapOf("kind" to kind, "atMs" to atMs.toDouble())

        val target =
            synchronized(lock) {
                send ?: run {
                    pending.addLast(trigger)

                    while (pending.size > MAX_PENDING) pending.removeFirst()

                    null
                }
            }

        target?.invoke(trigger)
    }

    fun attach(send: TriggerSend) {
        synchronized(lock) { this.send = send }
    }

    fun detach() {
        synchronized(lock) { send = null }
    }

    fun drain(): List<Map<String, Any>> =
        synchronized(lock) {
            pending.toList().also { pending.clear() }
        }
}
