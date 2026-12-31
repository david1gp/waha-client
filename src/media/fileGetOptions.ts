import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type FileGetOptions = {
  config: WahaClientConfig
  session?: string
  pathParts: string[]
}
