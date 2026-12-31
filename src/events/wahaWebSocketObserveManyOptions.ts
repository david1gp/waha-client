import type { WahaWebSocketEvent } from "./wahaWebSocketEvent.js"
import type { WahaWebSocketObserveOptions } from "./wahaWebSocketObserveOptions.js"

export type WahaWebSocketObserveManyOptions<TPayload = unknown> = WahaWebSocketObserveOptions<TPayload> & {
  onEvent: (event: WahaWebSocketEvent<TPayload>) => "continue" | "complete"
}
