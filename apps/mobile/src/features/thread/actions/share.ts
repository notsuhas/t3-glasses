import { setStringAsync } from "expo-clipboard";
import { Share } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { useSession } from "../../../state/session.ts";

export async function copyText(text: string) {
  const copied = await setStringAsync(text).catch(() => false);

  useSession.getState().notify(t(copied ? "thread.copied" : "thread.copyFailed"));
}

export function shareText(text: string) {
  void Share.share({ message: text });
}
