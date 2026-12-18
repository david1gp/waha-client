import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { App } from "./app.js"

export type AppUpdateOptions = {
  config: WahaClientConfig
  id: string
  body: App
}
