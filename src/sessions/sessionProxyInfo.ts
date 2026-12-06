import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import type { ProxyInfoDTO } from "../proxy/proxyInfoDTO.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaRequest } from "../client/wahaRequest.js"
import type { SessionPathOptions } from "./sessionPathOptionsSchema.js"
import { sessionPathOptionsSchema } from "./sessionPathOptionsSchema.js"
import { sessionResolveName } from "./sessionResolveName.js"

/** WAHA-local · POST /api/sessions/{session}/proxy/info — the session's proxy URL without credentials; no network call. */
export async function sessionProxyInfo(options: SessionPathOptions): PromiseResult<ProxyInfoDTO> {
  const op = "sessionProxyInfo"
  const parsed = a.safeParse(sessionPathOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config } = parsed.output
  const session = sessionResolveName(parsed.output.session, config.session)
  if (!session) return createResultError(op, "session is required (options.session or config.session)")

  return wahaRequest<ProxyInfoDTO>({
    config,
    method: "POST",
    path: wahaPathApi(`/sessions/${encodeURIComponent(session)}/proxy/info`),
  })
}
