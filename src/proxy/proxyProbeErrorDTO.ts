import type { ProxyProbeErrorCode } from "./proxyProbeErrorCodeSchema.js"

export type ProxyProbeErrorDTO = {
  code: ProxyProbeErrorCode
  message: string
}
