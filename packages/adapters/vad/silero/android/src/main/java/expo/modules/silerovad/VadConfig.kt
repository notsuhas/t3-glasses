package expo.modules.silerovad

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

internal class VadConfig : Record {
    @Field val threshold: Double = 0.5

    @Field val negThreshold: Double = 0.35

    @Field val minSpeechChunks: Int = 8

    @Field val minSilenceChunks: Int = 22

    fun gate() = SpeechGate(threshold.toFloat(), negThreshold.toFloat(), minSpeechChunks, minSilenceChunks)
}
