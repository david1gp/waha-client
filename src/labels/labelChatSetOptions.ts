import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { LabelID } from "./labelID.js"

export type LabelChatSetOptions = {
  config: WahaClientConfig
  session?: string
  chatId: string
  labels: LabelID[]
}
