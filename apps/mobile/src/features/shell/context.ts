import { createContext, use } from "react";

import { closeSidebar, openSidebar, progress } from "./controller.ts";

export const sidebar = { open: openSidebar, close: closeSidebar, progress };

export const SidebarContext = createContext(sidebar);

export function useSidebar() {
  return use(SidebarContext);
}
