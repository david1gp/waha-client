import * as a from "valibot"

/** Probe wait in ms, WAHA `ProxyProbeTimeout` (default 10000 server-side, range 1000..60000). */
export const proxyProbeTimeoutSchema = a.optional(a.pipe(a.number(), a.integer(), a.minValue(1000), a.maxValue(60000)))
