import * as a from "valibot"
import { proxyProbeTimeoutSchema } from "../proxy/proxyProbeTimeoutSchema.js"
import { sessionPathOptionsSchema } from "./sessionPathOptionsSchema.js"

export const sessionProxyProbeConnectOptionsSchema = a.object({
  ...sessionPathOptionsSchema.entries,
  timeout: proxyProbeTimeoutSchema,
})

export type SessionProxyProbeConnectOptions = a.InferInput<typeof sessionProxyProbeConnectOptionsSchema>
