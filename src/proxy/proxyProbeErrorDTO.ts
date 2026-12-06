import type { ProxyProbeErrorCode } from "./proxyProbeErrorCodeSchema.js"

/** WAHA `ProxyProbeError` - set on a probe result when `ok` is false. */
export type ProxyProbeErrorDTO = {
  code: ProxyProbeErrorCode
  message: string
}
