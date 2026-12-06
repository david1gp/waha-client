import type { ProxyProbeResultDTO } from "./proxyProbeResultDTO.js"

/** WAHA `ProxyWebSocketResult` - a WebSocket held open through the proxy. */
export type ProxyWebSocketResultDTO = ProxyProbeResultDTO & {
  url: string
  /** Milliseconds the connection stayed open; equals the requested duration when ok */
  duration: number | null
  sent: number
  received: number
}
