import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState } from "react";

import type { TShellItem } from "@repo/t3-client";

import { now } from "../../../../platform/clock.ts";
import { events } from "../../../../state/demo/data.ts";
import { useDevice } from "../../../../state/native/device.ts";
import { useSettings } from "../../../../state/preferences.ts";
import { useT3 } from "../../../../state/t3/context.ts";
import { eventLimit, savedEvents, saveEvent, type TEvent } from "../event-log.ts";

const sample: TEvent[] = events.map(([time, kind, detail, category]) => ({
  key: time,
  time,
  kind,
  detail,
  category,
}));

interface IEventFeed {
  scope: string;
  rows: TEvent[];
}

function shellKind(item: TShellItem, debug: boolean) {
  if (
    item.kind === "ignored" ||
    (!debug && (item.kind === "snapshot" || item.kind === "synchronized"))
  )
    return;

  return item.kind;
}

export function useEvents(paused: boolean) {
  const { api, scope, status } = useT3();
  const demo = useSettings((state) => state.demo);
  const persistent = useSettings((state) => state.settings.privacy.diagnosticLogs);
  const debug = useSettings((state) => state.settings.developer.debugLog);
  const focused = useIsFocused();
  const sequence = useRef(0);

  const [feed, setFeed] = useState<IEventFeed>(() => ({
    scope,
    rows: persistent ? savedEvents() : [],
  }));

  const [failedScope, setFailedScope] = useState<string>();
  const active = focused && !paused && !demo;

  useEffect(() => {
    if (!active) return;

    function append(category: string, kind: string, detail = "") {
      const timestamp = now();

      const event = {
        key: timestamp + "/" + sequence.current,
        time: new Date(timestamp).toLocaleTimeString(),
        kind,
        detail,
        category,
      };

      sequence.current += 1;

      if (persistent) saveEvent(event);

      setFeed((previous) => ({
        scope,
        rows: [event, ...(previous.scope === scope ? previous.rows.slice(0, eventLimit - 1) : [])],
      }));
    }

    const stop = useDevice.subscribe((next, previous) => {
      if (next.session !== previous.session) append("glasses", "session", next.session);

      if (next.registration !== previous.registration)
        append("glasses", "registration", next.registration);

      if (next.talking !== previous.talking)
        append("speech", next.talking ? "captureStarted" : "captureStopped");
    });

    const stream = api?.subscribeShell({
      onItem: (item) => {
        if (item.kind === "synchronized") setFailedScope(undefined);

        const kind = shellKind(item, debug);

        if (kind) append("t3", kind);
      },
      onError: () => setFailedScope(scope),
    });

    return () => {
      stop();
      stream?.close();
    };
  }, [active, api, debug, persistent, scope]);

  return {
    rows: demo ? sample : feed.scope === scope ? feed.rows : [],
    demo,
    persistent,
    connected: status === "connected",
    failed: failedScope === scope,
  };
}
