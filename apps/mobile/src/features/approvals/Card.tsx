import type { IThread } from "../thread/model.ts";
import { RequestCard } from "./RequestCard.tsx";

interface ICard {
  thread: IThread;
}

export function Card(props: ICard) {
  const { thread } = props;

  return <RequestCard key={thread.request?.id ?? thread.id} thread={thread} />;
}
