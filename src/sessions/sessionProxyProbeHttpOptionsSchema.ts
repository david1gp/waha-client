import * as a from "valibot"
import { proxyHttpMethodSchema } from "../proxy/proxyHttpMethodSchema.js"
import { proxyProbeTimeoutSchema } from "../proxy/proxyProbeTimeoutSchema.js"
import { proxyProbeUrlSchema } from "../proxy/proxyProbeUrlSchema.js"
import { sessionPathOptionsSchema } from "./sessionPathOptionsSchema.js"

export const sessionProxyProbeHttpOptionsSchema = a.object({
  ...sessionPathOptionsSchema.entries,
  timeout: proxyProbeTimeoutSchema,
  url: proxyProbeUrlSchema,
  method: a.optional(proxyHttpMethodSchema),
})

export type SessionProxyProbeHttpOptions = a.InferInput<typeof sessionProxyProbeHttpOptionsSchema>
