import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { ChannelRoleFilter } from "./channelRoleFilter.js"

export type ChannelListOptions = {
  config: WahaClientConfig
  session?: string
  role?: ChannelRoleFilter
}
