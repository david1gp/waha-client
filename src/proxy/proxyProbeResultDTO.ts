import type { ProxyProbeErrorDTO } from "./proxyProbeErrorDTO.js"

export type ProxyProbeResultDTO = {
  ok: boolean
  error: ProxyProbeErrorDTO | null
}
