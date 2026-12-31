import * as a from "valibot"
import { proxyProbeTimeoutSchema } from "../proxy/proxyProbeTimeoutSchema.js"
import { proxyProbeUrlSchema } from "../proxy/proxyProbeUrlSchema.js"
import { sessionPathOptionsSchema } from "./sessionPathOptionsSchema.js"

export const sessionProxyProbeWebsocketOptionsSchema = a.object({
  ...sessionPathOptionsSchema.entries,
  timeout: proxyProbeTimeoutSchema,
  url: proxyProbeUrlSchema,
  duration: a.optional(a.pipe(a.number(), a.integer(), a.minValue(1000), a.maxValue(600000))),
  pingInterval: a.optional(a.pipe(a.number(), a.integer(), a.minValue(0), a.maxValue(600000))),
})

export type SessionProxyProbeWebsocketOptions = a.InferInput<typeof sessionProxyProbeWebsocketOptionsSchema>
