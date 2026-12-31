import * as a from "valibot"

export const proxyProbeTimeoutSchema = a.optional(a.pipe(a.number(), a.integer(), a.minValue(1000), a.maxValue(60000)))
