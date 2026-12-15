import type { PluginContext } from "@hermes/plugin-sdk";
import { createContext, useContext } from "react";

export interface Host {
  docId: string;
  send(text: string): boolean;
  rest: PluginContext["rest"];
  openUrl(url: string): void;
}

const unavailableRest = (() =>
  Promise.reject(
    new Error("Hermes host unavailable"),
  )) as PluginContext["rest"];

export const HostContext = createContext<Host>({
  docId: "",
  send: () => false,
  rest: unavailableRest,
  openUrl: () => {},
});

export function useHost(): Host {
  return useContext(HostContext);
}
