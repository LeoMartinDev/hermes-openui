// Minimal typings for the parts of the Hermes desktop plugin SDK this plugin uses.
// Source of truth: apps/desktop/src/sdk/index.ts and contrib/plugin.ts in hermes-agent.
declare module "@hermes/plugin-sdk" {
  export const TRANSCRIPT_DIRECTIVE_AREA: "transcript.directives";

  export interface DirectiveProps {
    attrs: Readonly<Record<string, string>>;
    source: string;
    streaming: boolean;
    /** Session the directive's message belongs to (null on a fresh draft). */
    sessionId?: string | null;
  }

  export interface PluginRestOptions {
    method?: string;
    body?: unknown;
    timeoutMs?: number;
  }

  export interface PluginContext {
    register(contribution: { id: string; area: string; data: unknown }): void;
    /** REST to this plugin's backend, /api/plugins/hermes-openui/<path>. */
    rest<T>(path: string, opts?: PluginRestOptions): Promise<T>;
    os: {
      /** Open a URL in the OS default browser. Resolves false when it can't. */
      openExternal(url: string): Promise<boolean>;
    };
  }

  export const host: {
    composer: {
      /** Send text as if the user typed it and pressed Enter. False when no visible composer owns the session. */
      submit(sessionId: string | null, text: string): boolean;
    };
  };

  export function useQuery<T>(options: {
    queryKey: unknown[];
    queryFn: () => Promise<T>;
    enabled?: boolean;
    retry?: number;
    retryDelay?: number;
    staleTime?: number;
    refetchInterval?: number;
  }): { data: T | undefined; isPending: boolean; isError: boolean };
}
