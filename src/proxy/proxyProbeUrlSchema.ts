import * as a from "valibot"

export const proxyProbeUrlSchema = a.optional(a.pipe(a.string(), a.minLength(1)))
