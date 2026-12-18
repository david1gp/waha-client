import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { ApiKeyRequest } from "./apiKeyRequest.js"

export type ApiKeyUpdateOptions = {
  config: WahaClientConfig
  id: string
  body?: ApiKeyRequest
}
