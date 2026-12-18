import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { ApiKeyRequest } from "./apiKeyRequest.js"

export type ApiKeyCreateOptions = {
  config: WahaClientConfig
  body?: ApiKeyRequest
}
