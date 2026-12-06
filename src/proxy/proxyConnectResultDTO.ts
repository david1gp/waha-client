import type { ProxyProbeResultDTO } from "./proxyProbeResultDTO.js"

/** WAHA `ProxyConnectResult` - proxy server reachability. */
export type ProxyConnectResultDTO = ProxyProbeResultDTO & {
  /** Milliseconds to open the connection to the proxy */
  latency: number | null
  address: string | null
  port: number | null
}
