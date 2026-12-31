import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { QrCodeFormat } from "./qrCodeFormat.js"

export type AuthQrGetOptions = {
  config: WahaClientConfig
  session?: string
  format?: QrCodeFormat
}
