package expo.modules.nativeglasses.inputs

import com.meta.wearable.dat.inputs.Inputs
import com.meta.wearable.dat.inputs.addInputs
import com.meta.wearable.dat.inputs.removeInputs
import com.meta.wearable.dat.inputs.types.InputSource
import com.meta.wearable.dat.inputs.types.InputsConfiguration
import expo.modules.nativeglasses.session.SessionController
import expo.modules.nativeglasses.support.GlassesEmitter
import expo.modules.nativeglasses.support.GlassesEvent
import expo.modules.nativeglasses.support.GlassesException
import expo.modules.nativeglasses.support.cancelAll
import expo.modules.nativeglasses.support.glassesScope
import expo.modules.nativeglasses.support.orThrow
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.launch

internal object InputsController {
    private var sources: Set<InputSource>? = null

    private var inputs: Inputs? = null

    private var jobs: List<Job> = emptyList()

    fun add(names: List<String>) {
        // DAT treats an empty set as every source, which would take all buttons from Meta.
        if (names.isEmpty()) throw GlassesException.invalid("Pass at least one input source.")

        val selected =
            names
                .map { name ->
                    InputNames.sources[name]
                        ?: throw GlassesException.invalid("Unknown input source $name.")
                }.toSet()

        detach()
        attach(selected)
        sources = selected
    }

    fun remove() {
        sources = null

        detach()
    }

    fun reattach(reason: String) {
        val wanted = sources ?: return

        try {
            detach()
            attach(wanted)
            GlassesEmitter.emit(GlassesEvent.INPUTS_REATTACHED, mapOf("reason" to reason))
        } catch (error: GlassesException) {
            GlassesEmitter.capabilityError("inputs", error)
        }
    }

    fun reset() {
        sources = null
        inputs = null
        jobs.cancelAll()
        jobs = emptyList()
    }

    private fun attach(sources: Set<InputSource>) {
        val session = SessionController.require()
        val next = session.addInputs(InputsConfiguration(sources, consumeBack = true)).orThrow()

        inputs = next

        jobs =
            listOf(
                glassesScope.launch {
                    next.state.collect { state ->
                        GlassesEmitter.emit(
                            GlassesEvent.INPUTS_STATE,
                            mapOf("state" to InputNames.state(state)),
                        )
                    }
                },
                glassesScope.launch {
                    next.errors.filterNotNull().collect { GlassesEmitter.capabilityError("inputs", it) }
                },
                glassesScope.launch {
                    next.events.collect { GlassesEmitter.emit(GlassesEvent.INPUT, InputNames.serialize(it)) }
                },
            )
    }

    // DAT wants collectors cancelled before removeInputs.
    private fun detach() {
        jobs.cancelAll()
        jobs = emptyList()

        if (inputs == null) return

        inputs = null
        SessionController.started()?.removeInputs()?.orThrow()
    }
}
