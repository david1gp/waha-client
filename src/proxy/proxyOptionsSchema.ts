import * as a from "valibot"
import { wahaClientConfigSchema } from "../client/wahaClientConfigSchema.js"
import { proxyConfigSchema } from "./proxyConfigSchema.js"

export const proxyOptionsSchema = a.object({
  config: wahaClientConfigSchema,
  proxy: proxyConfigSchema,
})

export type ProxyOptions = a.InferInput<typeof proxyOptionsSchema>
