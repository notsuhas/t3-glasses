import { router } from "expo-router";

import { useSession } from "../../state/session.ts";

export function back() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

export function openThread(id: string) {
  router.push({ pathname: "/thread/[id]", params: { id } });
}

export function newChat() {
  useSession.setState({ freshChat: true });
  router.dismissTo("/");
}
