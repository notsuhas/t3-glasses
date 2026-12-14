package expo.modules.nativeglasses.support

import com.meta.wearable.dat.core.types.DatError

internal typealias GlassesSend = (String, Map<String, Any?>) -> Unit

internal object GlassesEmitter {
    @Volatile
    private var send: GlassesSend? = null

    fun attach(send: GlassesSend) {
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

    fun capabilityError(
        capability: String,
        error: DatError,
    ) {
        emit(
            GlassesEvent.CAPABILITY_ERROR,
            mapOf("capability" to capability, "code" to error.code(), "message" to error.description),
        )
    }

    fun capabilityError(
        capability: String,
        error: Throwable,
    ) {
        val code = (error as? GlassesException)?.code ?: "unexpectedError"

        emit(
            GlassesEvent.CAPABILITY_ERROR,
            mapOf(
                "capability" to capability,
                "code" to code,
                "message" to error.message,
            ),
        )
    }
}
