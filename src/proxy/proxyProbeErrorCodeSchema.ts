import * as a from "valibot"

/** Probe failure code, WAHA `ProxyErrorCode`. */
export const proxyProbeErrorCodeSchema = a.picklist([
  "PROXY_AUTH_FAILED",
  "PROXY_CONNECTION_REFUSED",
  "PROXY_HOST_NOT_FOUND",
  "PROXY_TIMEOUT",
  "PROXY_REJECTED",
  "PROXY_DISCONNECTED",
  "PROXY_INVALID",
  "PROXY_FAILED",
])

export type ProxyProbeErrorCode = a.InferOutput<typeof proxyProbeErrorCodeSchema>
