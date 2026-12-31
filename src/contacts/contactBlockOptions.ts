import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type ContactBlockOptions = {
  config: WahaClientConfig
  session?: string
  contactId: string
}
