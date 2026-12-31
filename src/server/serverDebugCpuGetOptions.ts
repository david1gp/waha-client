import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type ServerDebugCpuGetOptions = {
  config: WahaClientConfig
  seconds?: number
}
