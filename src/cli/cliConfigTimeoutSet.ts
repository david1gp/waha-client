import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

/** Apply a per-call HTTP timeout override from a CLI flag; the config is unchanged when the flag is absent. */
export function cliConfigTimeoutSet(config: WahaClientConfig, timeoutMs: number | undefined): WahaClientConfig {
  if (timeoutMs === undefined) return config
  return { ...config, timeoutMs }
}
