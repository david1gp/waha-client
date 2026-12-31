import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export function cliConfigTimeoutSet(config: WahaClientConfig, timeoutMs: number | undefined): WahaClientConfig {
  if (timeoutMs === undefined) return config
  return { ...config, timeoutMs }
}
