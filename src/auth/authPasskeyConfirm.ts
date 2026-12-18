import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import { wahaPathSession } from "../client/wahaPathSession.js"
import { wahaRequest } from "../client/wahaRequest.js"
import type { AuthPasskeyConfirmOptions } from "./authPasskeyConfirmOptions.js"
import { authResolveSession } from "./authResolveSession.js"

const authPasskeyConfirmOptionsSchema = a.object({
  config: a.custom<WahaClientConfig>((v) => typeof v === "object" && v !== null),
  session: a.optional(a.string()),
})

export async function authPasskeyConfirm(options: AuthPasskeyConfirmOptions): PromiseResult<unknown> {
  const op = "authPasskeyConfirm"
  const parsed = a.safeParse(authPasskeyConfirmOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, session } = parsed.output
  const sessionR = authResolveSession(op, config, session)
  if (!sessionR.success) return sessionR

  return wahaRequest({
    config,
    method: "POST",
    path: wahaPathSession(sessionR.data, "/auth/passkey/confirm"),
  })
}
