package expo.modules.kokorotts

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

internal class SynthesisRequest : Record {
    @Field val utteranceId: String = ""

    @Field val chunks: List<List<Int>> = emptyList()

    @Field val voiceUri: String = ""

    @Field val speed: Double = 1.0
}
