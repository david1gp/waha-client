import type { PromiseResult } from "#result"
import type { WahaWebSocketEvent } from "./wahaWebSocketEvent.js"

export type WahaWebSocketObserver<TPayload> = {
  readonly ready: PromiseResult<void>
  readonly event: PromiseResult<WahaWebSocketEvent<TPayload>>
  close(): void
}
