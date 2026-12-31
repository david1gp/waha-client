import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type ServerEnvironmentGetOptions = {
  config: WahaClientConfig
  all?: boolean
}
