import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { WahaPresenceStatus } from "./wahaPresenceStatus.js"

export type PresenceSetOptions = {
  config: WahaClientConfig
  session?: string
  presence: WahaPresenceStatus
  chatId?: string
}
