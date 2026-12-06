import type { ProxyScheme } from "../proxy/proxySchemeSchema.js"

export type ProxyConfig = {
  scheme?: ProxyScheme
  server: string
  username?: string
  password?: string
}
