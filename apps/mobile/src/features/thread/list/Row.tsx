import { memo } from "react";
import { StyleSheet } from "react-native";
import Animated from "react-native-reanimated";

import { optionLabel, useTranslation } from "../../../i18n/setup.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { Card } from "../../approvals/Card.tsx";
import { Feedback } from "../actions/Feedback.tsx";
import { useCurrentThread } from "../context.ts";
import { sameRow, type TRow } from "../rows.ts";
import { Placeholder } from "../states/Placeholder.tsx";
import { Result } from "../work/Result.tsx";
import { Transcript } from "../work/Transcript.tsx";
import { Bubble } from "./Bubble.tsx";
import { Message } from "./Message.tsx";
import { useEntering } from "./use-entering.ts";

type TThreadRow = Exclude<TRow, { kind: "loading" | "empty" | "message" }>;

interface IRow {
  row: TRow;
}

interface IThreadRow {
  row: TThreadRow;
}

const styles = StyleSheet.create({
  row: { paddingBottom: 22 },
});

// Rows that read the thread record re-render on shell updates, never on streamed text.
function ThreadRow(props: IThreadRow) {
  const { row } = props;
  const { t } = useTranslation();
  const thread = useCurrentThread();

  switch (row.kind) {
    case "transcript":
      return <Transcript thread={thread} />;
    case "result":
      return <Result thread={thread} />;
    case "approval":
      return <Card thread={thread} />;
    case "feedback":
      return <Feedback thread={thread} />;
    case "steer":
      return (
        <Text kind="caption">
          {t("thread.speakToSteerProviderWhileItWorks", {
            provider: optionLabel(thread.provider),
          })}
        </Text>
      );
    case "turn": {
      const turn = thread.turns?.[row.index];

      return turn ? <Bubble message={turn.message} attachment={turn.attachment} /> : null;
    }
    default:
      return row satisfies never;
  }
}

function Content(props: IRow) {
  const { row } = props;

  switch (row.kind) {
    case "loading":
    case "empty":
      return <Placeholder kind={row.kind} />;
    case "message":
      return <Message id={row.key} mine={row.mine} />;
    default:
      return <ThreadRow row={row} />;
  }
}

export const Row = memo(
  function Row(props: IRow) {
    const { row } = props;
    const enter = useEntering(row.key);

    return (
      <Animated.View {...enter} style={styles.row}>
        <Content row={row} />
      </Animated.View>
    );
  },
  (previous, next) => sameRow(previous.row, next.row),
);
