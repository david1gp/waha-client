import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { EventMessage } from "./eventMessage.js"

export type EventCreateOptions = {
  config: WahaClientConfig
  session?: string
  chatId: string
  event: EventMessage
  reply_to?: string
}
