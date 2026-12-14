package expo.modules.nativeaudio.session

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable

internal enum class MicSource(
    val value: String,
) : Enumerable {
    GLASSES("glasses"),

    PHONE("phone"),
}

internal class CaptureOptions : Record {
    @Field
    val source: MicSource = MicSource.PHONE

    @Field
    val voiceProcessing: Boolean = true
}
