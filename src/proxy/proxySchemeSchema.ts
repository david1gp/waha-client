import * as a from "valibot"

/** Proxy scheme, WAHA `ProxyScheme` (deployed `src/structures/enums.dto.ts`). */
export const proxySchemeSchema = a.picklist(["http", "https", "socks5"])

export type ProxyScheme = a.InferOutput<typeof proxySchemeSchema>
