import { useTranslation } from "../../../../i18n/setup.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { Row } from "../../layout/Row.tsx";

interface IRepairRow {
  add: () => void;
}

export function RepairRow(props: IRepairRow) {
  const { add } = props;
  const { t } = useTranslation();
  const shown = useSettings((state) => !state.demo && !!state.settings.connection.activeServerId);

  if (!shown) return null;

  return <Row label={t("common.rePair")} icon="arrow.clockwise" onPress={add} />;
}
