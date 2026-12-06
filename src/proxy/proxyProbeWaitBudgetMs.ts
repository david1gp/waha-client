// Same as wahaRequest's default abort timeout: probes never get less than the client default
const CLIENT_FLOOR_MS = 30_000
const CLIENT_MARGIN_MS = 5_000

/**
 * Client abort budget for one probe request. The server runs the handshake/answer wait first and then the hold
 * (WebSocket duration) after the connection is open, so both add up. Bounded by the probe schema maximums.
 */
export function proxyProbeWaitBudgetMs(handshakeMs: number, holdMs = 0): number {
  return Math.max(CLIENT_FLOOR_MS, handshakeMs + holdMs + CLIENT_MARGIN_MS)
}
