import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { PasskeyAssertionRequest } from "./passkeyAssertionRequest.js"

export type AuthPasskeyPostOptions = {
  config: WahaClientConfig
  session?: string
} & PasskeyAssertionRequest
