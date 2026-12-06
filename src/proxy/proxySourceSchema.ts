import * as a from "valibot"

/** Where the proxy config came from, WAHA `ProxySource`. */
export const proxySourceSchema = a.picklist(["session", "environment", "request"])

export type ProxySource = a.InferOutput<typeof proxySourceSchema>
