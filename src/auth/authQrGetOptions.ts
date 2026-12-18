import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { QrCodeFormat } from "./qrCodeFormat.js"

export type AuthQrGetOptions = {
  config: WahaClientConfig
  session?: string
  /** Default `"image"` → PNG bytes; `"raw"` → `{ value }`. */
  format?: QrCodeFormat
}
