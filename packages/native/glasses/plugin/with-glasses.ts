import {
  type ConfigPlugin,
  withAndroidManifest,
  withGradleProperties,
  withInfoPlist,
  withPodfile,
  withXcodeProject,
} from "expo/config-plugins";

import { applyGlassesManifest } from "./android/manifest.ts";
import { raiseMinSdk } from "./android/min-sdk.ts";
import { EMBED_PHASE_NAME, embedPaths, embedScript } from "./embed-frameworks.ts";
import { applyGlassesInfoPlist } from "./info-plist.ts";
import { type IGlassesPluginOptions, parseGlassesOptions } from "./options.ts";
import { withDeterministicUuids } from "./podfile.ts";

const SHELL_PHASE = "PBXShellScriptBuildPhase";

export const withGlasses: ConfigPlugin<Partial<IGlassesPluginOptions> | undefined> = (
  config,
  props,
) => {
  const options = parseGlassesOptions(props);

  const withPlist = withInfoPlist(config, (next) => {
    next.modResults = applyGlassesInfoPlist(next.modResults, options);

    return next;
  });

  const withPods = withPodfile(withPlist, (next) => {
    next.modResults.contents = withDeterministicUuids(next.modResults.contents);

    return next;
  });

  const withXcode = withXcodeProject(withPods, (next) => {
    const project = next.modResults;
    const target = project.getFirstTarget().uuid;

    // Re-running prebuild without --clean must not add the phase twice.
    if (!project.buildPhaseObject(SHELL_PHASE, EMBED_PHASE_NAME, target)) {
      project.addBuildPhase([], SHELL_PHASE, EMBED_PHASE_NAME, target, {
        shellPath: "/bin/sh",
        shellScript: embedScript(),
        ...embedPaths(),
      });
    }

    return next;
  });

  const withManifest = withAndroidManifest(withXcode, (next) => {
    next.modResults = applyGlassesManifest(next.modResults, options);

    return next;
  });

  return withGradleProperties(withManifest, (next) => {
    next.modResults = raiseMinSdk(next.modResults);

    return next;
  });
};
