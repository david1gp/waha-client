import type { ProxyHttpMethod } from "./proxyHttpMethodSchema.js"
import type { ProxyProbeResultDTO } from "./proxyProbeResultDTO.js"

export type ProxyHttpResultDTO = ProxyProbeResultDTO & {
  url: string
  method: ProxyHttpMethod
  status: number | null
  latency: number | null
  body: string | null
}
