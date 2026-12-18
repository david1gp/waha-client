import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { App } from "./app.js"

export type AppCreateOptions = {
  config: WahaClientConfig
  body: App
}
