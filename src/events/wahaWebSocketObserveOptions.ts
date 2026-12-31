import type * as a from "valibot"
import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { WahaWebSocketEvent } from "./wahaWebSocketEvent.js"

export type WahaWebSocketObserveOptions<TPayload = unknown> = {
  config: WahaClientConfig
  payloadSchema: a.GenericSchema<unknown, TPayload>
  session?: string
  events?: readonly string[]
  predicate?: (event: WahaWebSocketEvent<TPayload>) => boolean
}
