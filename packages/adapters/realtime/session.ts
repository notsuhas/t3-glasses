const CONNECT_TIMEOUT_MS = 15_000;
const CLEAN_CLOSE = 1000;
const MAX_PENDING_AUDIO = 512;

interface IWireClose {
  code?: number;
}

interface IWireHandlers {
  onOpen(): void;
  onMessage(data: string | ArrayBuffer): void;
  onClose(info: IWireClose): void;
}

export type TOpenSocket = (
  url: string,
  handlers: IWireHandlers,
  headers?: Record<string, string>,
) => IWireSocket;

interface IWireSocket {
  send(data: string): void;
  close(): void;
}

type TWireError = "t3_unreachable" | "t3_protocol_mismatch" | "audio_unavailable";

interface IRealtimeOptions {
  getApiKey(): string | Promise<string>;
  timers: { schedule(callback: () => void, ms: number): () => void };
}

interface IRealtimeError {
  new (code: TWireError, message: string): Error;
}

interface IProviderSession<TFrame> {
  open(handlers: IWireHandlers): IWireSocket;
  setup: unknown;
  receive(value: unknown, session: ISession<TFrame>): void;
  pump(session: ISession<TFrame>): Promise<void>;
}

export interface ISession<TFrame> {
  send(value: unknown): void;
  ready(): void;
  output(frame: TFrame): void;
  clearAudio(): void;
  signal: AbortSignal;
}

export function realtimeAdapter<TOption, TFrame, TTools>(
  option: TOption,
  runtime: IRealtimeOptions,
  ErrorType: IRealtimeError,
  provider: (key: string, audio: AsyncIterable<TFrame>, tools: TTools) => IProviderSession<TFrame>,
) {
  return {
    describe: () => option,
    async *converse(audio: AsyncIterable<TFrame>, tools: TTools, signal: AbortSignal) {
      signal.throwIfAborted();

      const key = await runtime.getApiKey();

      signal.throwIfAborted();

      yield* runSession(provider(key, audio, tools), runtime.timers, ErrorType, signal);
    },
  };
}

async function* runSession<TFrame>(
  options: IProviderSession<TFrame>,
  timers: IRealtimeOptions["timers"],
  ErrorType: IRealtimeError,
  signal: AbortSignal,
): AsyncIterable<TFrame> {
  signal.throwIfAborted();

  const controller = new AbortController();
  const queue: TFrame[] = [];

  let changed = Promise.withResolvers<void>();
  let socket: IWireSocket | undefined;
  let cancelTimer = () => {};
  let failure: unknown;
  let ready = false;
  let closed = false;

  function stop(error?: unknown): void {
    if (closed) return;

    closed = true;
    failure = error;
    cancelTimer();
    controller.abort(error);
    socket?.close();
    changed.resolve();
  }

  const abort = () => stop(signal.reason);

  const session: ISession<TFrame> = {
    signal: controller.signal,
    send: (value) => {
      if (!closed) socket?.send(JSON.stringify(value));
    },
    ready: () => {
      if (ready || closed) return;

      ready = true;
      cancelTimer();

      void options.pump(session).catch(() => {
        if (!closed) stop(new ErrorType("audio_unavailable", "Realtime audio input stopped"));
      });
    },
    output: (frame) => {
      if (closed) return;

      if (queue.length >= MAX_PENDING_AUDIO) {
        stop(new ErrorType("audio_unavailable", "Realtime audio playback fell behind"));

        return;
      }

      queue.push(frame);
      changed.resolve();
    },
    clearAudio: () => {
      queue.length = 0;
    },
  };

  try {
    signal.addEventListener("abort", abort, { once: true });

    cancelTimer = timers.schedule(
      () => stop(new ErrorType("t3_unreachable", "Realtime provider did not start the session")),
      CONNECT_TIMEOUT_MS,
    );

    try {
      socket = options.open({
        onOpen: () => session.send(options.setup),
        onMessage: (data) => {
          if (closed) return;

          try {
            const text = typeof data === "string" ? data : new TextDecoder().decode(data);

            options.receive(JSON.parse(text), session);
          } catch (error) {
            stop(
              error instanceof ErrorType
                ? error
                : new ErrorType("t3_protocol_mismatch", "Unreadable realtime event"),
            );
          }
        },
        onClose: ({ code }) =>
          stop(
            code === CLEAN_CLOSE && ready
              ? undefined
              : new ErrorType("t3_unreachable", "Realtime connection ended"),
          ),
      });
    } catch {
      stop(new ErrorType("t3_unreachable", "Could not open the realtime connection"));
    }

    while (true) {
      if (failure !== undefined) throw failure;

      const frame = queue.shift();

      if (frame !== undefined) yield frame;
      else if (closed) return;
      else {
        await changed.promise;

        changed = Promise.withResolvers<void>();
      }
    }
  } finally {
    signal.removeEventListener("abort", abort);
    stop();
  }
}
