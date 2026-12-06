import * as a from "valibot"
import { proxyProbeTimeoutSchema } from "../proxy/proxyProbeTimeoutSchema.js"
import { proxyProbeUrlSchema } from "../proxy/proxyProbeUrlSchema.js"
import { sessionPathOptionsSchema } from "./sessionPathOptionsSchema.js"

export const sessionProxyProbeExitIpOptionsSchema = a.object({
  ...sessionPathOptionsSchema.entries,
  timeout: proxyProbeTimeoutSchema,
  url: proxyProbeUrlSchema,
})

export type SessionProxyProbeExitIpOptions = a.InferInput<typeof sessionProxyProbeExitIpOptionsSchema>
