import { useMessages } from "../../../state/threads.ts";

interface IStream {
  id: string;
}

// Owns the live subscription so each streamed chunk re-renders this null leaf, not the list.
export function Stream(props: IStream) {
  const { id } = props;

  useMessages(id);

  return null;
}
