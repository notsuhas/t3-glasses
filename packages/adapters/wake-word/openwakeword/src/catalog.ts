import type { IModelFile } from "@repo/native-models";

export interface IWakeModel extends IModelFile {
  id: string;
  phrase: string;
}

const RELEASE = "https://github.com/dscripka/openWakeWord/releases/download/v0.5.1";

export const MEL_MODEL = {
  name: "melspectrogram.onnx",
  url: `${RELEASE}/melspectrogram.onnx`,
  bytes: 1_087_958,
  sha256: "ba2b0e0f8b7b875369a2c89cb13360ff53bac436f2895cced9f479fa65eb176f",
} satisfies IModelFile;

export const EMBEDDING_MODEL = {
  name: "embedding_model.onnx",
  url: `${RELEASE}/embedding_model.onnx`,
  bytes: 1_326_578,
  sha256: "70d164290c1d095d1d4ee149bc5e00543250a7316b59f31d056cff7bd3075c1f",
} satisfies IModelFile;

// Pretrained wake models are CC BY-NC-SA 4.0, so they are fetched, never committed.
export const WAKE_MODELS: readonly IWakeModel[] = [
  wakeModel(
    "hey_jarvis_v0.1",
    "hey jarvis",
    1_271_370,
    "94a13cfe60075b132f6a472e7e462e8123ee70861bc3fb58434a73712ee0d2cb",
  ),
  wakeModel(
    "alexa_v0.1",
    "alexa",
    854_246,
    "6ff566a01d12670e8d9e3c59da32651db1575d17272a601b7f8a39283dfbae3e",
  ),
  wakeModel(
    "hey_mycroft_v0.1",
    "hey mycroft",
    857_691,
    "c2a311e8fa1338de89c31b3b46dc4dffd4af2f9a8d6ddead48893c2d301b1f18",
  ),
  wakeModel(
    "hey_rhasspy_v0.1",
    "hey rhasspy",
    204_081,
    "5a9b3ed3be2910e35780e097905aa9f35a9c10038df47914cf2b3ec4d670f6ea",
  ),
];

function wakeModel(id: string, phrase: string, bytes: number, sha256: string): IWakeModel {
  return { id, phrase, name: `${id}.onnx`, url: `${RELEASE}/${id}.onnx`, bytes, sha256 };
}
