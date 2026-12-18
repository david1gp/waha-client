import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { GroupsListFields } from "./groupsListFields.js"
import type { GroupsPagination } from "./groupsPagination.js"

export type GroupListOptions = {
  config: WahaClientConfig
  session?: string
} & GroupsPagination &
  GroupsListFields
