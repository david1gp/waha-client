import * as a from "valibot"
import { proxyOptionsSchema } from "./proxyOptionsSchema.js"
import { proxyProbeTimeoutSchema } from "./proxyProbeTimeoutSchema.js"
import { proxyProbeUrlSchema } from "./proxyProbeUrlSchema.js"

export const proxyProbeExitIpOptionsSchema = a.object({
  ...proxyOptionsSchema.entries,
  timeout: proxyProbeTimeoutSchema,
  url: proxyProbeUrlSchema,
})

export type ProxyProbeExitIpOptions = a.InferInput<typeof proxyProbeExitIpOptionsSchema>
