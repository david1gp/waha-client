import type { PromiseResult } from "#result"

export type WahaWebSocketObserveManyObserver = {
  readonly ready: PromiseResult<void>
  readonly completed: PromiseResult<void>
  close(): void
}
