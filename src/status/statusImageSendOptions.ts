import type { WahaFile } from "../media/wahaFile.js"
import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"

export type StatusImageSendOptions = {
  config: WahaClientConfig
  session?: string
  file: WahaFile
  caption?: string
  id?: string
  contacts?: string[]
  /** Allow contacts to reshare the status. WAHA defaults to true when omitted. */
  canBeReshared?: boolean
}
