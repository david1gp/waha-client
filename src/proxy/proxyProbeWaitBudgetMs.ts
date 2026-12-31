const CLIENT_FLOOR_MS = 30_000
const CLIENT_MARGIN_MS = 5_000

export function proxyProbeWaitBudgetMs(handshakeMs: number, holdMs = 0): number {
  return Math.max(CLIENT_FLOOR_MS, handshakeMs + holdMs + CLIENT_MARGIN_MS)
}
