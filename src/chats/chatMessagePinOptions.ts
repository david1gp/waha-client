import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { PinDuration } from "./pinDuration.js"

export type ChatMessagePinOptions = {
  config: WahaClientConfig
  session?: string
  chatId: string
  messageId: string
  duration: PinDuration
}
