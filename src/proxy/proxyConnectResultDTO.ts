import type { ProxyProbeResultDTO } from "./proxyProbeResultDTO.js"

export type ProxyConnectResultDTO = ProxyProbeResultDTO & {
  latency: number | null
  address: string | null
  port: number | null
}
