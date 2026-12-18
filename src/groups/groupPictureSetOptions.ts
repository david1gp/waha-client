import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { WahaFile } from "../media/wahaFile.js"

export type GroupPictureSetOptions = {
  config: WahaClientConfig
  session?: string
  id: string
  file: WahaFile
}
