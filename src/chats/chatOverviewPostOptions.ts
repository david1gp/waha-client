import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { OverviewBodyRequest } from "./overviewBodyRequest.js"

export type ChatOverviewPostOptions = {
  config: WahaClientConfig
  session?: string
  pagination: OverviewBodyRequest["pagination"]
  filter?: OverviewBodyRequest["filter"]
}
