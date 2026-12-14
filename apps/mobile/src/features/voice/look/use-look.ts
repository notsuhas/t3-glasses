import { File } from "expo-file-system";
import { useCallback, useEffect, useRef, useState } from "react";

import { glasses, type TCameraResolution } from "@repo/native-glasses";

import { schedule } from "../../../platform/clock.ts";
import { useDevice } from "../../../state/native/device.ts";
import { useSettings } from "../../../state/preferences.ts";

type TLook = { kind: "busy" | "demo" | "failed" } | { kind: "photo"; uri: string };

const sessionDeadline = 15000;

const resolution = { "720p": "low", "1080p": "medium", full: "high" } satisfies Record<
  string,
  TCameraResolution
>;

function waitForSession(signal: AbortSignal) {
  if (signal.aborted || useDevice.getState().session === "started") return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    function clear() {
      cancel();
      unsubscribe();
      signal.removeEventListener("abort", abort);
    }

    function abort() {
      clear();
      resolve();
    }

    const cancel = schedule(() => {
      clear();
      reject(new Error("Glasses session timed out"));
    }, sessionDeadline);

    const unsubscribe = useDevice.subscribe(({ session }) => {
      if (session === "started") abort();
    });

    signal.addEventListener("abort", abort, { once: true });
  });
}

async function takePhoto(signal: AbortSignal) {
  const access = await glasses.requestPermission("camera");

  if (signal.aborted) return;
  if (access !== "granted") throw new Error("Camera permission denied");

  useDevice.setState({ looking: true });

  try {
    await waitForSession(signal);

    if (signal.aborted) return;

    const { photoResolution } = useSettings.getState().settings.glasses;

    const image = await glasses.capturePhoto({
      resolution: resolution[photoResolution],
      frameRate: 2,
    });

    if (!signal.aborted) return image.uri;

    deletePhoto(image.uri);
  } finally {
    useDevice.setState({ looking: false });
  }
}

function deletePhoto(uri: string) {
  const file = new File(uri);

  if (file.exists) file.delete();
}

export function useLook(demo: boolean) {
  const [look, setLook] = useState<TLook>();
  const current = useRef<AbortController | null>(null);
  const uri = useRef<string | null>(null);

  const dispose = useCallback(() => {
    current.current?.abort();

    if (uri.current) deletePhoto(uri.current);

    uri.current = null;
  }, []);

  useEffect(() => dispose, [dispose]);

  const clear = useCallback(() => {
    dispose();
    setLook(undefined);
  }, [dispose]);

  const capture = useCallback(async () => {
    if (current.current || useDevice.getState().looking) return;

    clear();

    if (demo) {
      setLook({ kind: "demo" });

      return;
    }

    const request = new AbortController();

    current.current = request;
    setLook({ kind: "busy" });

    try {
      const next = await takePhoto(request.signal);

      if (!next) return;

      uri.current = next;
      setLook({ kind: "photo", uri: next });
    } catch {
      if (!request.signal.aborted) setLook({ kind: "failed" });
    } finally {
      current.current = null;
    }
  }, [clear, demo]);

  return { look, capture, clear };
}
