package expo.modules.nativeaudio.host

// One captured chunk in the host format: 16 kHz, mono, PCM16.
class PcmFrame(
    val samples: ShortArray,
    val timestampNanos: Long,
    val source: String,
)
