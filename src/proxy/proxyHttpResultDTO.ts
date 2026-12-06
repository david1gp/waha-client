import type { ProxyHttpMethod } from "./proxyHttpMethodSchema.js"
import type { ProxyProbeResultDTO } from "./proxyProbeResultDTO.js"

/** WAHA `ProxyHttpResult` - a website reached through the proxy. */
export type ProxyHttpResultDTO = ProxyProbeResultDTO & {
  url: string
  method: ProxyHttpMethod
  status: number | null
  /** Milliseconds round trip through the proxy */
  latency: number | null
  /** Up to 16 KB of the answer; empty for HEAD */
  body: string | null
}
