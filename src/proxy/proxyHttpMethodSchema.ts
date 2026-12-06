import * as a from "valibot"

/** HTTP method for the website probe, WAHA `ProxyHttpMethod` (default HEAD). */
export const proxyHttpMethodSchema = a.picklist(["GET", "HEAD"])

export type ProxyHttpMethod = a.InferOutput<typeof proxyHttpMethodSchema>
