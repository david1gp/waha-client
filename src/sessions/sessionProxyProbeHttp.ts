import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaClientConfigProbe } from "../client/wahaClientConfigProbe.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaRequest } from "../client/wahaRequest.js"
import type { ProxyHttpResultDTO } from "../proxy/proxyHttpResultDTO.js"
import { proxyProbeServerDefaults } from "../proxy/proxyProbeServerDefaults.js"
import { proxyProbeWaitBudgetMs } from "../proxy/proxyProbeWaitBudgetMs.js"
import {
  type SessionProxyProbeHttpOptions,
  sessionProxyProbeHttpOptionsSchema,
} from "./sessionProxyProbeHttpOptionsSchema.js"
import { sessionResolveName } from "./sessionResolveName.js"

/** WAHA · POST /api/sessions/{session}/proxy/probe/http — a website reached through the session's proxy. */
export async function sessionProxyProbeHttp(options: SessionProxyProbeHttpOptions): PromiseResult<ProxyHttpResultDTO> {
  const op = "sessionProxyProbeHttp"
  const parsed = a.safeParse(sessionProxyProbeHttpOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, timeout, url, method } = parsed.output
  const session = sessionResolveName(parsed.output.session, config.session)
  if (!session) return createResultError(op, "session is required (options.session or config.session)")

  const budgetMs = proxyProbeWaitBudgetMs(timeout ?? proxyProbeServerDefaults.timeoutMs)
  return wahaRequest<ProxyHttpResultDTO>({
    config: wahaClientConfigProbe(config, budgetMs),
    method: "POST",
    path: wahaPathApi(`/sessions/${encodeURIComponent(session)}/proxy/probe/http`),
    body: bodyOmitUndefined({ timeout, url, method }),
  })
}
