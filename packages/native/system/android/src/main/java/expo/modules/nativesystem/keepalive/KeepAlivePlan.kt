package expo.modules.nativesystem.keepalive

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

// Text arrives localized from JS.
internal class KeepAlivePlan : Record {
    @Field
    val title: String = ""

    @Field
    val body: String = ""

    @Field
    val channelName: String = ""

    @Field
    val delaySeconds: Double = 120.0

    @Field
    val refreshSeconds: Double = 60.0

    fun text() = KeepAliveText(title, body, channelName)
}
