import { File } from "expo-file-system";

import { AppError } from "@repo/core/errors";
import { glasses, type TCameraResolution } from "@repo/native-glasses";
import type { IT3Client } from "@repo/t3-client";

import { schedule } from "../../platform/clock.ts";
import { useSettings } from "../preferences.ts";
import { useDevice } from "./device.ts";

const sessionDeadline = 15000;

function ready() {
  if (useDevice.getState().session === "started") return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const cancel = schedule(() => {
      unsubscribe();
      reject(new AppError("glasses_unavailable", "No session"));
    }, sessionDeadline);

    const unsubscribe = useDevice.subscribe((state) => {
      if (state.session !== "started") return;

      cancel();
      unsubscribe();
      resolve();
    });
  });
}

const resolution = { "720p": "low", "1080p": "medium", full: "high" } satisfies Record<
  string,
  TCameraResolution
>;

export async function capture() {
  const { photoResolution } = useSettings.getState().settings.glasses;

  if ((await glasses.requestPermission("camera")) !== "granted")
    throw new AppError("glasses_unavailable", "Camera permission denied");

  useDevice.setState({ looking: true });

  try {
    await ready();

    const image = await glasses.capturePhoto({
      resolution: resolution[photoResolution],
      frameRate: 2,
    });

    const file = new File(image.uri);

    try {
      const { width, height } = image;

      return {
        name: file.name,
        mimeType: file.type || "image/jpeg",
        bytes: await file.bytes(),
        width,
        height,
      };
    } finally {
      file.delete();
    }
  } finally {
    useDevice.setState({ looking: false });
  }
}

export async function photo(api: IT3Client) {
  const { name, mimeType, bytes } = await capture();

  return api.uploadAttachment({ type: "image", name, mimeType, bytes });
}
