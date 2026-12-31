import type { WahaClientConfig } from "./wahaClientConfigSchema.js"

export function wahaClientConfigProbe(config: WahaClientConfig, budgetMs: number): WahaClientConfig {
  return { ...config, retries: 0, timeoutMs: config.timeoutMs ?? budgetMs }
}
