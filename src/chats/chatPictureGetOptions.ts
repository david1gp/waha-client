import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type ChatPictureGetOptions = {
  config: WahaClientConfig
  session?: string
  chatId: string
  refresh?: boolean
}
