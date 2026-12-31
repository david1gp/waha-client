import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type ChatMessageReadOptions = {
  config: WahaClientConfig
  session?: string
  chatId: string
  messages?: number
  days?: number
}
