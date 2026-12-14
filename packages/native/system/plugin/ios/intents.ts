import { type ConfigPlugin, IOSConfig, withXcodeProject } from "expo/config-plugins";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const PACKAGE_JSON = "@repo/native-system/package.json";

const INTENTS_FOLDER = "intents";

const SWIFT = ".swift";

function intentSources(projectRoot: string) {
  const resolve = createRequire(join(projectRoot, "package.json")).resolve;
  const folder = join(dirname(resolve(PACKAGE_JSON)), INTENTS_FOLDER);

  return readdirSync(folder)
    .filter((file) => file.endsWith(SWIFT))
    .toSorted()
    .map((file) => ({ file, contents: readFileSync(join(folder, file), "utf8") }));
}

// The system only reads App Intents metadata from the app target, so the sources are copied there.
export const withAppIntents: ConfigPlugin = (config) =>
  withXcodeProject(config, (next) => {
    const { projectRoot, platformProjectRoot } = next.modRequest;
    const projectName = IOSConfig.XcodeUtils.getProjectName(projectRoot);

    for (const { file, contents } of intentSources(projectRoot)) {
      next.modResults = IOSConfig.XcodeProjectFile.createBuildSourceFile({
        project: next.modResults,
        nativeProjectRoot: platformProjectRoot,
        filePath: join(projectName, file),
        fileContents: contents,
        overwrite: true,
      });
    }

    return next;
  });
