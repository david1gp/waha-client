import type { ProxySource } from "./proxySourceSchema.js"

/** WAHA `ProxyInfo` - the proxy URL without credentials. */
export type ProxyInfoDTO = {
  source: ProxySource
  url: string
  username: string | null
}
