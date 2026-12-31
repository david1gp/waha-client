import type { ProxyProbeResultDTO } from "./proxyProbeResultDTO.js"

export type ProxyExitIpResultDTO = ProxyProbeResultDTO & {
  ip: string | null
  url: string
}
