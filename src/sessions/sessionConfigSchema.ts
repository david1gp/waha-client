import * as a from "valibot"

export const sessionConfigSchema = a.optional(a.record(a.string(), a.unknown()))
