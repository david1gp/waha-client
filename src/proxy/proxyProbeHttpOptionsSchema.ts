import * as a from "valibot"
import { proxyHttpMethodSchema } from "./proxyHttpMethodSchema.js"
import { proxyOptionsSchema } from "./proxyOptionsSchema.js"
import { proxyProbeTimeoutSchema } from "./proxyProbeTimeoutSchema.js"
import { proxyProbeUrlSchema } from "./proxyProbeUrlSchema.js"

export const proxyProbeHttpOptionsSchema = a.object({
  ...proxyOptionsSchema.entries,
  timeout: proxyProbeTimeoutSchema,
  url: proxyProbeUrlSchema,
  method: a.optional(proxyHttpMethodSchema),
})

export type ProxyProbeHttpOptions = a.InferInput<typeof proxyProbeHttpOptionsSchema>
