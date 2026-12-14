import { defineConfig } from "vite-plus";

const CROSS_PACKAGE = {
  group: [
    "**/core/src/**",
    "**/t3-client/src/**",
    "**/testing/src/**",
    "**/native/*/src/**",
    "**/adapters/*/*/src/**",
    "**/apps/*/src/**",
  ],
  message: "Import another package by name (@repo/...), never by relative path.",
};

const CORE_IMPORTS = {
  group: ["@repo/*"],
  message: "Core imports no workspace package.",
};

const T3_CLIENT_IMPORTS = {
  group: ["@repo/*", "!@repo/core", "!@repo/core/*"],
  message: "The T3 client imports only @repo/core.",
};

const NATIVE_IMPORTS = {
  group: ["@repo/*"],
  message: "A native module imports no workspace package.",
};

const ADAPTER_IMPORTS = {
  group: ["@repo/adapter-*", "@repo/mobile", "@repo/testing", "@repo/testing/*"],
  message: "An adapter imports only @repo/core, @repo/t3-client and @repo/native-*.",
};

const restrict = (pattern: object): Record<string, ["error", object]> => ({
  "eslint/no-restricted-imports": ["error", { patterns: [CROSS_PACKAGE, pattern] }],
});

export default defineConfig({
  staged: {
    "*": ["vp fmt --no-error-on-unmatched-pattern", "vp lint --no-error-on-unmatched-pattern"],
    "{*.{ts,tsx,mjs},package.json,.fallowrc.json}": () => "fallow --fail-on-issues",
    "*.swift": ["swiftformat", "swiftlint lint --strict --quiet"],
    "*.{kt,kts}": "ktlint -F",
  },
  fmt: {
    sortImports: {
      internalPattern: ["@repo/"],
      groups: [["builtin", "external"], "internal", ["parent", "sibling", "index"]],
      newlinesBetween: true,
    },
    ignorePatterns: [
      "docs/**",
      "**/*.md",
      "apps/mobile/ios/**",
      "apps/mobile/android/**",
      "apps/mobile/pods/**",
    ],
  },
  lint: {
    plugins: ["typescript", "unicorn", "import"],
    jsPlugins: [{ name: "repo", specifier: "./tools/oxlint-plugin-repo/index.ts" }],
    ignorePatterns: ["apps/mobile/ios/**", "apps/mobile/android/**", "**/*.config.js"],
    options: {
      typeAware: true,
      typeCheck: true,
      reportUnusedDisableDirectives: "error",
    },
    rules: {
      "repo/quality-policy": "error",
      "typescript/no-deprecated": "error",
      "no-console": "off",
      "typescript/no-explicit-any": "error",
      "typescript/no-floating-promises": "error",
      "typescript/consistent-type-imports": "error",
      "max-lines": ["error", { max: 250, skipBlankLines: true, skipComments: true }],
      "eslint/no-restricted-imports": ["error", { patterns: [CROSS_PACKAGE] }],
      "repo/tests-in-tests-folder": "error",
      "repo/index-reexports-only": "error",
      "repo/type-name-prefix": "error",
      "repo/max-comment-lines": "error",
      "repo/padding-lines": "error",
      "repo/folder-size": "error",
      "repo/no-group-prefix-filenames": "error",
      "repo/no-platform-ternary": "error",
      "repo/no-hermes-missing-methods": "error",
    },
    overrides: [
      {
        files: ["packages/core/src/**"],
        excludeFiles: ["**/__tests__/**"],
        rules: restrict(CORE_IMPORTS),
      },
      {
        files: ["packages/t3-client/src/**"],
        excludeFiles: ["**/__tests__/**"],
        rules: restrict(T3_CLIENT_IMPORTS),
      },
      {
        files: ["packages/native/**/src/**"],
        excludeFiles: ["**/__tests__/**"],
        rules: restrict(NATIVE_IMPORTS),
      },
      {
        files: ["packages/adapters/**/src/**"],
        excludeFiles: ["**/__tests__/**"],
        rules: restrict(ADAPTER_IMPORTS),
      },
      {
        files: ["apps/mobile/app/**"],
        rules: { "repo/index-reexports-only": "off" },
      },
      {
        files: ["apps/mobile/**", "packages/native/**", "packages/adapters/**"],
        plugins: ["react", "jsx-a11y"],
      },
    ],
  },
});
