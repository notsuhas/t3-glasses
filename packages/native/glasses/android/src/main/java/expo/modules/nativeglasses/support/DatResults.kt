package expo.modules.nativeglasses.support

import com.meta.wearable.dat.core.types.DatError
import com.meta.wearable.dat.core.types.DatResult

internal fun <T, E : DatError> DatResult<T, E>.orThrow(): T =
    fold({
        it
    }, { error, cause -> throw GlassesException.dat(error, cause) })

// Enum errors become camelCase codes, matching the Swift error names iOS reports.
internal fun DatError.code(): String {
    val name = (this as? Enum<*>)?.name ?: return javaClass.simpleName.replaceFirstChar { it.lowercase() }

    return name
        .lowercase()
        .split('_')
        .mapIndexed { index, part -> if (index == 0) part else part.replaceFirstChar { it.uppercase() } }
        .joinToString("")
}
