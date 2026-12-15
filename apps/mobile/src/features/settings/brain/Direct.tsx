import type { TSettings } from "@repo/core/settings";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Field } from "../controls/Field.tsx";
import { Secret } from "../controls/Secret.tsx";

type TDirectField = keyof TSettings["brain"]["direct"];

function setDirect(field: TDirectField, value: string) {
  const { settings, set } = useSettings.getState();

  return set("brain", { direct: { ...settings.brain.direct, [field]: value.trim() || null } });
}

export function Direct() {
  const { t } = useTranslation();
  const { baseUrl, model } = useSettings((state) => state.settings.brain.direct);

  return (
    <>
      <Field
        label={t("brain.baseUrl")}
        keyboardType="url"
        value={baseUrl}
        onChange={(value) => setDirect("baseUrl", value)}
      />

      <Field
        label={t("brain.model")}
        value={model}
        onChange={(value) => setDirect("model", value)}
      />

      <Secret name="direct" />
    </>
  );
}
