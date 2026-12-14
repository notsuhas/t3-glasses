import { Redirect } from "expo-router";

import { OrbPreview } from "../../src/ui/art/orb/Preview.tsx";

export default function OrbPreviewRoute() {
  if (!__DEV__) return <Redirect href="/" />;

  return <OrbPreview />;
}
