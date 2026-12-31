import * as a from "valibot"

export const proxySourceSchema = a.picklist(["session", "environment", "request"])

export type ProxySource = a.InferOutput<typeof proxySourceSchema>
