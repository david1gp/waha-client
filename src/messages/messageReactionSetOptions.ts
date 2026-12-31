import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type MessageReactionSetOptions = {
  config: WahaClientConfig
  session?: string
  messageId: string
  reaction: string
}
