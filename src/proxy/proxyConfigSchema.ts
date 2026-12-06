import * as a from "valibot"
import { proxySchemeSchema } from "./proxySchemeSchema.js"

/** Proxy to check, WAHA `ProxyConfig` (deployed `src/structures/sessions.dto.ts`). */
export const proxyConfigSchema = a.object({
  scheme: a.optional(proxySchemeSchema),
  server: a.pipe(a.string(), a.minLength(1)),
  username: a.optional(a.string()),
  password: a.optional(a.string()),
})
