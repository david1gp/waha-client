import * as a from "valibot"

export const proxyHttpMethodSchema = a.picklist(["GET", "HEAD"])

export type ProxyHttpMethod = a.InferOutput<typeof proxyHttpMethodSchema>
