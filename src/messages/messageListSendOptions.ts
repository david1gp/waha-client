import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { MessageListMessage } from "./messageListMessage.js"

export type MessageListSendOptions = {
  config: WahaClientConfig
  session?: string
  chatId: string
  message: MessageListMessage
  reply_to?: string
}
