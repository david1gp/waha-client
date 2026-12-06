import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type MessageSeenSendOptions = {
  config: WahaClientConfig
  session?: string
  chatId: string
  messageId?: string
  messageIds?: string[]
  participant?: string
  /** Receipt type. `played` marks voice notes, video notes and view-once media as played and requires messageIds. Defaults to `read`. */
  type?: "read" | "played"
}
