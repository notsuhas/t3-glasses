package expo.modules.nativeaudio.support

internal typealias AudioSend = (String, Map<String, Any?>) -> Unit

// Thread-safe: the capture thread and plugins emit off the main thread.
internal object AudioEmitter {
    @Volatile
    private var send: AudioSend? = null

    fun attach(send: AudioSend) {
        this.send = send
    }

    fun detach() {
        send = null
    }

    fun emit(
        name: String,
        body: Map<String, Any?>,
    ) {
        send?.invoke(name, body)
    }
}
