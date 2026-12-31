import * as a from "valibot"

export const proxySchemeSchema = a.picklist(["http", "https", "socks5"])

export type ProxyScheme = a.InferOutput<typeof proxySchemeSchema>
