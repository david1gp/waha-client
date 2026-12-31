import type { ProxySource } from "./proxySourceSchema.js"

export type ProxyInfoDTO = {
  source: ProxySource
  url: string
  username: string | null
}
