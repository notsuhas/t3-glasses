import { router } from "expo-router";
import { useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import type { IT3Client } from "@repo/t3-client";

import { useTranslation } from "../../../i18n/setup.ts";
import { now } from "../../../platform/clock.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useT3 } from "../../../state/t3/context.ts";
import { useServer } from "../../../state/t3/server.ts";
import { haptics } from "../../../ui/motion/haptics.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { revisit, steps } from "../../onboarding/steps.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { PairStatus } from "./PairStatus.tsx";
import { Server } from "./Server.tsx";

type TTest =
  | { api: IT3Client; phase: "checking" | "failed" }
  | { api: IT3Client; phase: "success"; latency: number };

function add() {
  router.push("/settings/add");
}

function selectServer(id: string) {
  const { settings, update, demo } = useSettings.getState();

  if (!demo && settings.connection.activeServerId === id) return;

  update({
    demo: false,
    settings: { ...settings, connection: { ...settings.connection, activeServerId: id } },
  });
}

export function Connection() {
  const { t } = useTranslation();
  const [test, setTest] = useState<TTest>();
  const running = useRef<IT3Client | undefined>(undefined);
  const { api, refresh, status } = useT3();
  const demo = useSettings((state) => state.demo);
  const activeId = useSettings((state) => state.settings.connection.activeServerId);

  const ids = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.id)),
  );

  const names = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.name)),
  );

  const addresses = useSettings(
    useShallow(({ settings }) => settings.connection.servers.map((server) => server.addresses[0])),
  );

  const { expires } = useServer();
  const result = test?.api === api ? test : undefined;

  async function check() {
    if (!api) {
      refresh();

      return;
    }

    if (running.current === api) return;

    running.current = api;
    setTest({ api, phase: "checking" });

    const started = now();

    try {
      await api.getConfig();

      if (running.current !== api) return;

      setTest({ api, phase: "success", latency: now() - started });
      haptics.runFinished();
    } catch {
      if (running.current !== api) return;

      setTest({ api, phase: "failed" });
      haptics.runFailed();
    } finally {
      if (running.current === api) running.current = undefined;
    }
  }

  return (
    <Page title={t("connection.connection")}>
      <Server />

      <Section
        title={t("connection.t3Servers")}
        note={ids.length === 0 ? t("connection.noSavedServers") : undefined}
      >
        {ids.map((id, index) => {
          const name = names[index] ?? t("options.unknown");
          const address = addresses[index];

          return (
            <Row
              key={id}
              label={name}
              detail={name === address ? undefined : address}
              selected={!demo && id === activeId}
              onPress={() => selectServer(id)}
            />
          );
        })}
        <Row
          label={t("connection.addServer")}
          icon="plus"
          detail={t("connection.scanAQRCodePasteALink")}
          onPress={add}
        />
        {(demo || activeId) && (
          <Row
            label={t("connection.tokenPermissions")}
            icon="shield"
            detail={t("connection.expiresExpires", { expires })}
            onPress={() => router.push("/settings/token")}
          />
        )}
        {!demo && activeId && (
          <Row label={t("common.rePair")} icon="arrow.clockwise" onPress={add} />
        )}
      </Section>

      {!demo && activeId && (
        <Button
          label={t("connection.testConnection")}
          tone="soft"
          disabled={result?.phase === "checking" || status === "connecting"}
          onPress={() => void check()}
        />
      )}

      {!demo && activeId && (status === "connecting" || result?.phase === "checking") && (
        <PairStatus tone="progress" message={t("connection.testInProgress")} />
      )}

      {result?.phase === "success" && (
        <PairStatus
          tone="success"
          message={t("connection.testSucceeded", { latency: result.latency })}
        />
      )}

      {result?.phase === "failed" && <PairStatus tone="error" message={t("connection.failed")} />}

      <Section title={t("connection.repeatSetup")}>
        {steps.map((label, index) => (
          <Row key={label} label={label} onPress={() => revisit(index)} />
        ))}
      </Section>
    </Page>
  );
}
