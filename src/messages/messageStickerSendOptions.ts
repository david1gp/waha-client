import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { WahaFile } from "../media/wahaFile.js"

export type MessageStickerSendOptions = {
  config: WahaClientConfig
  session?: string
  chatId: string
  file: WahaFile
  reply_to?: string
}
