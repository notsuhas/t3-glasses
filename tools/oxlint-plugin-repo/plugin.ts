import { definePlugin } from "vite-plus/lint/plugins";

import folderSize from "./rules/folder-size.ts";
import indexReexportsOnly from "./rules/index-reexports-only.ts";
import maxCommentLines from "./rules/max-comment-lines.ts";
import noGroupPrefixFilenames from "./rules/no/group-prefix-filenames.ts";
import noHermesMissingMethods from "./rules/no/hermes-missing-methods.ts";
import noPlatformTernary from "./rules/no/platform-ternary.ts";
import paddingLines from "./rules/padding-lines.ts";
import qualityPolicy from "./rules/quality/policy.ts";
import testsInTestsFolder from "./rules/tests-in-tests-folder.ts";
import typeNamePrefix from "./rules/type-name-prefix.ts";

export default definePlugin({
  meta: { name: "repo" },
  rules: {
    "quality-policy": qualityPolicy,
    "tests-in-tests-folder": testsInTestsFolder,
    "index-reexports-only": indexReexportsOnly,
    "type-name-prefix": typeNamePrefix,
    "max-comment-lines": maxCommentLines,
    "padding-lines": paddingLines,
    "folder-size": folderSize,
    "no-group-prefix-filenames": noGroupPrefixFilenames,
    "no-platform-ternary": noPlatformTernary,
    "no-hermes-missing-methods": noHermesMissingMethods,
  },
});
