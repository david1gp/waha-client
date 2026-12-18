import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { PhoneNumbersAppName } from "./phoneNumbersAppName.js"

export type PhoneNumbersCacheStatsGetOptions = {
  config: WahaClientConfig
  session?: string
  app?: PhoneNumbersAppName
}
