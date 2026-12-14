import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import type { IThread } from "../../thread/model.ts";
import { Reveal } from "../Reveal.tsx";
import { ThreadRow } from "./ThreadRow.tsx";

interface IHistory {
  threads: IThread[];
  current: string;
  order: number;
}

const groups: IThread["group"][] = ["today", "yesterday", "earlier"];

export function History(props: IHistory) {
  const { t } = useTranslation();

  const { threads, current, order } = props;

  const filled = groups
    .map((group) => ({ group, items: threads.filter((item) => item.group === group) }))
    .filter((entry) => entry.items.length > 0);

  if (!filled.length)
    return (
      <Reveal order={order} style={{ paddingTop: 26 }}>
        <Text kind="caption">{t("drawer.noThreads")}</Text>
      </Reveal>
    );

  return filled.map((entry, index) => (
    <Reveal key={entry.group} order={order + index} style={{ paddingTop: 26, gap: 2 }}>
      <Text kind="caption" accessibilityRole="header" style={{ paddingBottom: 6 }}>
        {optionLabel(entry.group)}
      </Text>

      {entry.items.map((item) => (
        <ThreadRow
          key={item.id}
          id={item.id}
          title={item.title}
          project={item.project}
          status={item.status}
          current={current}
        />
      ))}
    </Reveal>
  ));
}
