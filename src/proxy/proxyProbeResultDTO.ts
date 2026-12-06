import type { ProxyProbeErrorDTO } from "./proxyProbeErrorDTO.js"

/** WAHA `ProxyProbeResult` - base of every probe answer. Probe failures come back as HTTP 200 with `ok: false`. */
export type ProxyProbeResultDTO = {
  ok: boolean
  error: ProxyProbeErrorDTO | null
}
