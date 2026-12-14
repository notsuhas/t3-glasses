export const EMBED_PHASE_NAME = "Embed MWDAT Frameworks";

const DAT_FRAMEWORKS = [
  "MWDATCore",
  "MWDATCamera",
  "MWDATInputs",
  "MWDATSpeech",
  "MWDATMockDevice",
] as const;

// CocoaPods links the SPM products but does not embed them, so the app copies and signs them.
export function embedScript() {
  return [
    `FRAMEWORKS=(${DAT_FRAMEWORKS.map((name) => `"${name}"`).join(" ")})`,
    'for fw in "${FRAMEWORKS[@]}"; do',
    '  SRC="${BUILT_PRODUCTS_DIR}/${fw}.framework"',
    '  DST="${BUILT_PRODUCTS_DIR}/${FRAMEWORKS_FOLDER_PATH}/${fw}.framework"',
    '  if [ -d "${SRC}" ]; then',
    '    mkdir -p "$(dirname "${DST}")"',
    '    cp -R "${SRC}" "${DST}"',
    '    if [ -n "${EXPANDED_CODE_SIGN_IDENTITY}" ]; then',
    '      codesign --force --sign "${EXPANDED_CODE_SIGN_IDENTITY}" --preserve-metadata=identifier,entitlements "${DST}"',
    "    fi",
    "  fi",
    "done",
  ].join("\n");
}

export function embedPaths() {
  return {
    inputPaths: DAT_FRAMEWORKS.map((name) => `"\${BUILT_PRODUCTS_DIR}/${name}.framework"`),
    outputPaths: DAT_FRAMEWORKS.map(
      (name) => `"\${BUILT_PRODUCTS_DIR}/\${FRAMEWORKS_FOLDER_PATH}/${name}.framework"`,
    ),
  };
}
