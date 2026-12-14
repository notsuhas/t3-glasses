import { memo, useContext } from "react";

import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { Menu } from "../actions/Menu.tsx";
import { KeyContext, useMessage } from "../data/store.ts";
import { Thinking } from "../work/Thinking.tsx";
import { Bubble } from "./Bubble.tsx";

interface IMessage {
  id: string;
  mine: boolean;
}

// Subscribes to its own message, so a streamed chunk re-renders only this row.
export const Message = memo(function Message(props: IMessage) {
  const { id, mine } = props;
  const queryKey = useContext(KeyContext);
  const message = useMessage(queryKey, id);

  if (!message) return null;

  if (mine) return <Bubble message={message.text} />;

  if (message.streaming && !message.text) return <Thinking />;

  const reply = (
    <Text kind="reply">
      {message.text}
      {message.streaming && <Text color={colors.blue}> ▍</Text>}
    </Text>
  );

  return message.streaming ? reply : <Menu text={message.text}>{reply}</Menu>;
});
