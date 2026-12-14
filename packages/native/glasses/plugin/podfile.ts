const DETERMINISTIC_UUIDS =
  "install! 'cocoapods', installation_method.last.merge(:deterministic_uuids => true)";

const PREPARE_LINE = /^prepare_react_native_project![ \t]*$/mu;

// CocoaPods can reuse the project UUID once DAT's SPM products are added; deterministic UUIDs avoid it.
export function withDeterministicUuids(podfile: string) {
  if (podfile.includes(DETERMINISTIC_UUIDS)) return podfile;

  return podfile.replace(PREPARE_LINE, (line) => `${line}\n${DETERMINISTIC_UUIDS}`);
}
