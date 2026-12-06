import type { WahaClientConfig } from "./wahaClientConfigSchema.js"

/**
 * Config for a proxy probe request: one attempt only (a repeated probe re-runs a long wait and distorts the result),
 * and a client abort budget that covers the probe's own wait. An explicit config.timeoutMs still wins.
 */
export function wahaClientConfigProbe(config: WahaClientConfig, budgetMs: number): WahaClientConfig {
  return { ...config, retries: 0, timeoutMs: config.timeoutMs ?? budgetMs }
}
