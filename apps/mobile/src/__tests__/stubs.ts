import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createElement, Fragment, type ReactNode } from "react";

// React reads these on component types; the default-export proxy must leave them undefined.
const REACT_KEYS = new Set([
  "$$typeof",
  "prototype",
  "defaultProps",
  "propTypes",
  "contextTypes",
  "childContextTypes",
  "getDerivedStateFromProps",
  "getDerivedStateFromError",
  "contextType",
  "compare",
  "render",
  "type",
  "_payload",
  "_init",
  "then",
  "toJSON",
]);

export function host(props: { children?: ReactNode }) {
  return props.children;
}

export function empty() {
  return null;
}

interface IList {
  data?: readonly unknown[];
  renderItem?: (info: { item: unknown; index: number }) => ReactNode;
  ListHeaderComponent?: ReactNode;
  ListEmptyComponent?: ReactNode;
}

export function list(props: IList) {
  const { data = [], renderItem, ListHeaderComponent, ListEmptyComponent } = props;
  const items = data.map((item, index) => renderItem?.({ item, index }));

  return createElement(
    Fragment,
    null,
    ListHeaderComponent,
    ...(items.length > 0 ? items : [ListEmptyComponent]),
  );
}

function shared(initial?: unknown) {
  let current = initial;

  return {
    get value() {
      return current;
    },
    set value(next: unknown) {
      current = next;
    },
    get: () => current,
    set: (next: unknown) => {
      current = next;
    },
    modify: () => {},
    addListener: () => {},
    removeListener: () => {},
  };
}

const APP_ROOT = join(import.meta.dir, "..", "..");

const SOURCES = ["app", "src"]
  .flatMap((folder) =>
    readdirSync(join(APP_ROOT, folder), { recursive: true, encoding: "utf8" }).map((file) =>
      join(APP_ROOT, folder, file),
    ),
  )
  .filter((file) => /\.tsx?$/u.test(file) && !file.includes("__tests__"))
  .map((file) => readFileSync(file, "utf8"));

// Bun links named exports eagerly, so each stub lists the names the app imports from it.
export function importedNames(source: string) {
  const pattern = new RegExp(
    `import\\s+(?:type\\s+)?([\\w\\s{},*]+?)\\s+from\\s+"${source.replace(/[/.]/gu, "\\$&")}"`,
    "gu",
  );

  return SOURCES.flatMap((text) =>
    [...text.matchAll(pattern)].flatMap((match) => {
      const clause = match[1] ?? "";
      const named = /\{([^}]*)\}/u.exec(clause)?.[1] ?? "";

      return named
        .split(",")
        .map(
          (part) =>
            part
              .trim()
              .replace(/^type\s+/u, "")
              .split(/\s+as\s+/u)[0] ?? "",
        )
        .filter(Boolean);
    }),
  );
}

const EXPORT_LIST = /export\s*(?:type\s*)?\{([^}]*)\}/gu;

const EXPORT_DECLARATION =
  /export\s+(?:declare\s+)?(?:async\s+)?(?:function\*?|const|let|var|class|enum)\s+([\w$]+)/gu;

const CJS_GETTER = /^\s*get\s+([\w$]+)\(\)/gmu;

const CJS_ASSIGN = /exports\.([\w$]+)\s*=/gu;

const EXPORT_ALL = /export\s*\*\s*from\s*["']([^"']+)["']/gu;

// Names the real module exports, read statically so the library code never runs.
function exportedNames(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file)) return [];

  seen.add(file);

  let text = "";

  try {
    text = readFileSync(file, "utf8");
  } catch {
    return [];
  }

  const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/gu, "");

  const listed = [...code.matchAll(EXPORT_LIST)].flatMap((match) =>
    (match[1] ?? "").split(",").map((part) => (part.split(/\s+as\s+/u).at(-1) ?? "").trim()),
  );

  const declared = [EXPORT_DECLARATION, CJS_GETTER, CJS_ASSIGN].flatMap((pattern) =>
    [...code.matchAll(pattern)].map((match) => match[1] ?? ""),
  );

  const nested = [...code.matchAll(EXPORT_ALL)].flatMap((match) => {
    const target = match[1] ?? "";

    try {
      return exportedNames(Bun.resolveSync(target, dirname(file)), seen);
    } catch {
      return [];
    }
  });

  return [...listed, ...declared, ...nested].filter(
    (name) => /^[\w$]+$/u.test(name) && name !== "default",
  );
}

function libraryNames(source: string) {
  try {
    return exportedNames(Bun.resolveSync(source, APP_ROOT));
  } catch {
    return [];
  }
}

export const LAYOUT_ANIMATION =
  /^(Fade|Slide|Zoom|Bounce|Flip|Stretch|Roll|Rotate|Pinwheel|LightSpeed|Curved|Sequenced|Jumping|Entering|Exiting|Linear|Keyframe)/u;

// Reanimated layout animations are chainable builders: FadeIn.duration(200).delay(40).
export const chain: object = new Proxy(function builder() {}, {
  get: () => () => chain,
  apply: () => chain,
  construct: () => chain,
});

export function component(name: string) {
  return Object.assign((props: { children?: ReactNode }) => host(props), { displayName: name });
}

export function fallback(name: string): unknown {
  if (/^[A-Z]/u.test(name)) return component(name);

  if (name.startsWith("use")) return (initial?: unknown) => shared(initial);

  return (value?: unknown) => value;
}

// Capitalised exports render children, hooks return shared values, everything else is a no-op.
export function stub(source: string, overrides: Record<string, unknown> = {}) {
  const names = [
    ...new Set([...importedNames(source), ...libraryNames(source), ...Object.keys(overrides)]),
  ];

  const exports = Object.fromEntries(
    names.map((name) => [name, overrides[name] ?? fallback(name)]),
  );

  return {
    ...exports,
    default: new Proxy(Object.assign(component("Default"), exports), {
      get: (target, key) => {
        const name = String(key);

        if (name in target) return target[name as keyof typeof target];

        return REACT_KEYS.has(name) ? undefined : fallback(name);
      },
    }),
  };
}

export function namespace(overrides: Record<string, unknown> = {}) {
  return new Proxy(overrides, {
    get: (target, key) => target[String(key)] ?? fallback(String(key)),
  });
}
