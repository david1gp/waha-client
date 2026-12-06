import type { ProxyProbeResultDTO } from "./proxyProbeResultDTO.js"

/** WAHA `ProxyExitIpResult` - the IP address the internet sees behind the proxy. */
export type ProxyExitIpResultDTO = ProxyProbeResultDTO & {
  ip: string | null
  url: string
}
