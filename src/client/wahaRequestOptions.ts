import type { WahaClientConfig } from "./wahaClientConfigSchema.js"

export type WahaRequestOptions = {
  config: WahaClientConfig
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
  path: string
  query?: Record<string, string | number | boolean | readonly string[] | undefined | null>
  body?: unknown
  injectSession?: boolean
  responseType?: "json" | "bytes" | "text" | "void"
  headers?: Record<string, string>
}
