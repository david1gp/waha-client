import * as a from "valibot"
import { createResult, createResultError, type Result } from "#result"
import type { ProxyConfig } from "../../sessions/proxyConfig.js"
import { proxySchemeSchema } from "../proxySchemeSchema.js"

export type ProxyConfigFlags = {
  proxyServer: string
  proxyScheme?: string
  proxyUsername?: string
  proxyPasswordEnv?: string
}

/**
 * Build a WAHA ProxyConfig from CLI flags.
 * The password is never a flag value: `proxyPasswordEnv` names the environment variable that holds it,
 * so it stays out of argv and shell history.
 */
export function proxyConfigFlagsParse(flags: ProxyConfigFlags): Result<ProxyConfig> {
  const op = "proxyConfigFlagsParse"
  const scheme = flags.proxyScheme === undefined ? undefined : a.safeParse(proxySchemeSchema, flags.proxyScheme)
  if (scheme !== undefined && !scheme.success) {
    return createResultError(op, "proxyScheme must be http, https, or socks5")
  }

  const password = flags.proxyPasswordEnv === undefined ? undefined : process.env[flags.proxyPasswordEnv]
  if (flags.proxyPasswordEnv !== undefined && !password) {
    return createResultError(op, `Environment variable ${flags.proxyPasswordEnv} is not set or empty`)
  }

  return createResult({
    server: flags.proxyServer,
    ...(scheme?.success ? { scheme: scheme.output } : {}),
    ...(flags.proxyUsername === undefined ? {} : { username: flags.proxyUsername }),
    ...(password === undefined ? {} : { password }),
  })
}
