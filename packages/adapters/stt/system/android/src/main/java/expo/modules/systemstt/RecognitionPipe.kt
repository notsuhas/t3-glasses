package expo.modules.systemstt

import android.content.Intent
import android.media.AudioFormat
import android.os.Handler
import android.os.ParcelFileDescriptor
import android.speech.RecognizerIntent
import androidx.annotation.RequiresApi
import expo.modules.nativeaudio.host.PcmConsumer
import expo.modules.nativeaudio.host.PcmFrame
import expo.modules.nativeaudio.host.PcmHost
import java.io.IOException
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.ArrayBlockingQueue
import kotlin.concurrent.thread

internal class RecognitionPipe(
    override val pluginId: String,
    private val handler: Handler,
    private val onInputEnded: () -> Unit,
) : PcmConsumer {
    private val descriptors = ParcelFileDescriptor.createPipe()

    private val pending = ArrayBlockingQueue<ShortArray>(QUEUE_CAPACITY)

    @Volatile
    var inputEnded = false
        private set

    private val writer = thread(name = "speech-pcm", isDaemon = true) { writeFrames() }

    @RequiresApi(33)
    fun configure(intent: Intent) {
        intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, descriptors[0])
        intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, PcmHost.SAMPLE_RATE)
        intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1)
        intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT)
        intent.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_AUDIO_SOURCE)
    }

    override fun consume(frame: PcmFrame) {
        if (!inputEnded) pending.offer(frame.samples)
    }

    override fun captureDidStop() {
        inputEnded = true
        handler.post(onInputEnded)
    }

    fun finish() {
        if (!pending.offer(END)) {
            pending.poll()
            pending.offer(END)
        }
    }

    fun close() {
        inputEnded = true
        writer.interrupt()

        for (descriptor in descriptors) {
            runCatching { descriptor.close() }
        }
    }

    private fun writeFrames() {
        try {
            ParcelFileDescriptor.AutoCloseOutputStream(descriptors[1]).use { output ->
                while (!Thread.currentThread().isInterrupted) {
                    val samples = pending.take()

                    if (samples === END) return

                    val bytes =
                        ByteBuffer
                            .allocate(
                                samples.size * Short.SIZE_BYTES,
                            ).order(ByteOrder.LITTLE_ENDIAN)
                    bytes.asShortBuffer().put(samples)
                    output.write(bytes.array())
                }
            }
        } catch (_: IOException) {
            // The recognizer may shut down or use its own mic instead of reading the pipe.
        } catch (_: InterruptedException) {
            Thread.currentThread().interrupt()
        }
    }

    private companion object {
        const val QUEUE_CAPACITY = 64

        val END = ShortArray(0)
    }
}
