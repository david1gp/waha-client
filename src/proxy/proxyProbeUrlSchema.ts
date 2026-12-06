import * as a from "valibot"

/** Probe target URL; the server validates the format and applies its default when omitted. */
export const proxyProbeUrlSchema = a.optional(a.pipe(a.string(), a.minLength(1)))
