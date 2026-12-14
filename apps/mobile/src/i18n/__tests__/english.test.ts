import { expect, test } from "bun:test";
import { createInstance } from "i18next";

import { announcement } from "../../features/notifications/message.ts";
import { options } from "../config.ts";
import type { TTranslate } from "../keys.ts";

test("device locale fallback, brand interpolation and spoken approval preserve agent text", async () => {
  const locale = createInstance();

  await locale.init(options("de-DE", "Echo"));

  const t: TTranslate = (key, params) => locale.t(key, params ?? {});
  const prompt = "Run {{appName}} & retry?";

  expect(t("glasses.usingPhone", { context: "ios" })).toBe("Using iPhone");
  expect(t("glasses.usingPhone", { context: "android" })).toBe("Using phone");
  expect(t("glasses.usingPhone", { context: "other" })).toBe("Using phone");
  expect(t("common.appName")).toBe("Echo");
  expect(t("common.wakePhrase")).toBe("Hey Echo");
  expect(t("notifications.restartAssistant")).toBe("Echo stopped. Tap to restart.");
  expect(t("approvals.secondsLeft", { count: 1 })).toBe("1 second left");
  expect(t("approvals.secondsLeft", { count: 8 })).toBe("8 seconds left");
  expect(announcement({ id: "needs-approval", prompt }, t)).toBe("Needs approval. " + prompt);
  expect(announcement({ id: "summary", text: prompt }, t)).toBe(prompt);
});
