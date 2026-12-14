import { withPodfile, type ConfigPlugin } from "expo/config-plugins";

const MARK = "# onnxruntime pods from NuGet and vendored sources";

const LINES = [
  `  ${MARK}`,
  `  pod 'onnxruntime-c', :podspec => File.join(__dir__, '..', 'pods', 'onnxruntime-c.podspec.json')`,
  `  pod 'onnxruntime-objc', :path => File.join(__dir__, '..', 'pods', 'onnxruntime-objc')`,
].join("\n");

// download.onnxruntime.ai is down (microsoft/onnxruntime#34408); drop this once it serves pods again.
export const withOnnxruntime: ConfigPlugin = (config) =>
  withPodfile(config, (next) => {
    const source = next.modResults.contents;

    if (source.includes(MARK)) return next;

    if (!/^\s*use_expo_modules!.*$/mu.test(source))
      throw new Error("use_expo_modules! not found in Podfile");

    next.modResults.contents = source.replace(
      /^\s*use_expo_modules!.*$/mu,
      (line) => `${line}\n${LINES}`,
    );

    return next;
  });
