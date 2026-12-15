import { router } from "expo-router";
import { createContext, useContext } from "react";
import type { SharedValue } from "react-native-reanimated";
import { createStore, useStore, type StoreApi } from "zustand";

import { useSettings } from "../../../state/preferences.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { steps } from "../steps.ts";
import { deriveExit, deriveStep, type TStatus } from "./model.ts";

interface IActions {
  label: string;
  disabled: boolean;
  status: TStatus;
  links: string[];
  note: string;
}

interface IFlow {
  index: number;
  repeat: boolean;
  actions: IActions;
}

interface IHandlers {
  primary: () => void;
  links: (() => void)[];
  celebrate: () => void;
  skipped: number[];
}

interface IFlowApi {
  store: StoreApi<IFlow>;
  handlers: Readonly<IHandlers>;
  axis: SharedValue<number>;
  bind: (patch: Partial<IHandlers>) => void;
  advance: () => void;
  retreat: () => void;
  declare: (actions: IActions) => void;
}

const idle: IActions = { label: "", disabled: true, status: "idle", links: [], note: "" };

function same(a: IActions, b: IActions) {
  return (
    a.label === b.label &&
    a.disabled === b.disabled &&
    a.status === b.status &&
    a.note === b.note &&
    a.links.join("\n") === b.links.join("\n")
  );
}

export function createFlow(index: number, repeat: boolean, axis: SharedValue<number>): IFlowApi {
  const store = createStore<IFlow>()(() => ({ index, repeat, actions: idle }));
  const handlers: IHandlers = { primary: () => {}, links: [], celebrate: () => {}, skipped: [] };

  function go(to: number) {
    axis.set(to > store.getState().index ? 1 : -1);
    store.setState({ index: to });
    useSettings.getState().update({ step: to });
  }

  function finish() {
    useSettings.getState().update({ step: steps.length });
    router.replace("/");
  }

  function advance() {
    const state = store.getState();
    const exit = deriveExit(state.index, state.repeat, steps.length);

    handlers.celebrate();

    if (exit === "leave") back();
    else if (exit === "finish") finish();
    else go(deriveStep(state.index, 1, handlers.skipped));
  }

  function retreat() {
    const state = store.getState();

    if (state.repeat) back();
    else if (state.index > 0) go(deriveStep(state.index, -1, handlers.skipped));
  }

  function bind(patch: Partial<IHandlers>) {
    Object.assign(handlers, patch);
  }

  function declare(actions: IActions) {
    if (!same(store.getState().actions, actions)) store.setState({ actions });
  }

  return { store, handlers, axis, bind, advance, retreat, declare };
}

export const FlowContext = createContext<IFlowApi | null>(null);

export function useFlowApi() {
  const api = useContext(FlowContext);

  if (!api) throw new Error("Onboarding flow is missing its provider");

  return api;
}

export function useFlow<T>(selector: (state: IFlow) => T) {
  return useStore(useFlowApi().store, selector);
}
