import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { GroupParticipantRef } from "./groupParticipantRef.js"

export type GroupParticipantJoinRequestApproveOptions = {
  config: WahaClientConfig
  session?: string
  id: string
  participants: GroupParticipantRef[]
}
