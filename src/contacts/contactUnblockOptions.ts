import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type ContactUnblockOptions = {
  config: WahaClientConfig
  session?: string
  contactId: string
}
