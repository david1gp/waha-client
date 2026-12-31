import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type EventCancelOptions = {
  config: WahaClientConfig
  session?: string
  id: string
}
