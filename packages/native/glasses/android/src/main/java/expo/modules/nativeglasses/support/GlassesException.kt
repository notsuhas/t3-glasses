package expo.modules.nativeglasses.support

import com.meta.wearable.dat.core.types.DatError
import expo.modules.kotlin.exception.CodedException

internal class GlassesException(
    code: String,
    message: String,
    cause: Throwable? = null,
) : CodedException(code, message, cause) {
    companion object {
        fun notConfigured() =
            GlassesException("notConfigured", "Glasses are not configured; call configure() first.")

        fun noSession() = GlassesException("noSession", "No glasses session is running.")

        fun unavailable(capability: String) =
            GlassesException("unavailable", "The glasses did not grant $capability.")

        fun invalid(reason: String) = GlassesException("invalid", reason)

        fun timedOut(what: String) = GlassesException("timedOut", "Timed out waiting for $what.")

        fun dat(
            error: DatError,
            cause: Throwable?,
        ) = GlassesException(error.code(), error.description, cause)
    }
}
