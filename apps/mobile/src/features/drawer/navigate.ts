import { router, type Href } from "expo-router";

import { newChat } from "../../ui/navigation/actions.ts";
import { closeSidebar } from "../shell/controller.ts";

const home = "/";

function move(target: string, href: Href, current: string) {
  if (target === current) return;

  if (current === home) router.push(href);
  else router.replace(href);
}

export function goTo(href: Extract<Href, string>, current: string) {
  closeSidebar(() => move(href, href, current));
}

export function goToThread(id: string, current: string) {
  closeSidebar(() => move(`/thread/${id}`, { pathname: "/thread/[id]", params: { id } }, current));
}

export function startChat(current: string) {
  if (current !== home) {
    closeSidebar(newChat);

    return;
  }

  newChat();
  closeSidebar();
}
