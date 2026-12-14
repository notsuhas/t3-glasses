import { MenuView, type NativeActionEvent } from "@expo/ui/community/menu";
import type { ReactNode } from "react";

import { useTranslation } from "../../../i18n/setup.ts";
import { copyText, shareText } from "./share.ts";

interface IMenu {
  text: string;
  children: ReactNode;
}

// Native long-press context menu: system lift preview, blur and haptic.
export function Menu(props: IMenu) {
  const { text, children } = props;
  const { t } = useTranslation();

  function act(event: NativeActionEvent) {
    if (event.nativeEvent.event === "copy") void copyText(text);
    else shareText(text);
  }

  return (
    <MenuView
      shouldOpenOnLongPress
      onPressAction={act}
      actions={[
        { id: "copy", title: t("thread.copyText"), image: "doc.on.doc" },
        { id: "share", title: t("thread.shareText"), image: "square.and.arrow.up" },
      ]}
    >
      {children}
    </MenuView>
  );
}
