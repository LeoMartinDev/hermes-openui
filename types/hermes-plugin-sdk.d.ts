declare module "@hermes/plugin-sdk" {
  export const TRANSCRIPT_DIRECTIVE_AREA: "transcript.directives";

  export interface DirectiveProps {
    attrs: Readonly<Record<string, string>>;
    source: string;
    streaming: boolean;
  }

  export interface PluginContext {
    register(contribution: { id: string; area: string; data: unknown }): void;
    rest<T>(path: string): Promise<T>;
  }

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
