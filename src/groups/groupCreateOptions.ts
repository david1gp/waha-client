import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { GroupCreateRequest } from "./groupCreateRequest.js"

export type GroupCreateOptions = {
  config: WahaClientConfig
  session?: string
  name: string
  participants: GroupCreateRequest["participants"]
  isParent?: boolean
  linkedParentId?: string
}
