import * as a from "valibot"
import { proxyOptionsSchema } from "./proxyOptionsSchema.js"
import { proxyProbeTimeoutSchema } from "./proxyProbeTimeoutSchema.js"

export const proxyProbeConnectOptionsSchema = a.object({
  ...proxyOptionsSchema.entries,
  timeout: proxyProbeTimeoutSchema,
})

export type ProxyProbeConnectOptions = a.InferInput<typeof proxyProbeConnectOptionsSchema>
