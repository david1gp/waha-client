import type { ProxyProbeResultDTO } from "./proxyProbeResultDTO.js"

export type ProxyWebSocketResultDTO = ProxyProbeResultDTO & {
  url: string
  duration: number | null
  sent: number
  received: number
}
