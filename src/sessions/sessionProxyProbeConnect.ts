import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import type { ProxyConnectResultDTO } from "../proxy/proxyConnectResultDTO.js"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaClientConfigProbe } from "../client/wahaClientConfigProbe.js"
import { wahaRequest } from "../client/wahaRequest.js"
import { proxyProbeServerDefaults } from "../proxy/proxyProbeServerDefaults.js"
import { proxyProbeWaitBudgetMs } from "../proxy/proxyProbeWaitBudgetMs.js"
import {
  sessionProxyProbeConnectOptionsSchema,
  type SessionProxyProbeConnectOptions,
} from "./sessionProxyProbeConnectOptionsSchema.js"
import { sessionResolveName } from "./sessionResolveName.js"

/** WAHA · POST /api/sessions/{session}/proxy/probe/connect — is the session's proxy server reachable; credentials are not checked. */
export async function sessionProxyProbeConnect(
  options: SessionProxyProbeConnectOptions,
): PromiseResult<ProxyConnectResultDTO> {
  const op = "sessionProxyProbeConnect"
  const parsed = a.safeParse(sessionProxyProbeConnectOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, timeout } = parsed.output
  const session = sessionResolveName(parsed.output.session, config.session)
  if (!session) return createResultError(op, "session is required (options.session or config.session)")

  const budgetMs = proxyProbeWaitBudgetMs(timeout ?? proxyProbeServerDefaults.timeoutMs)
  return wahaRequest<ProxyConnectResultDTO>({
    config: wahaClientConfigProbe(config, budgetMs),
    method: "POST",
    path: wahaPathApi(`/sessions/${encodeURIComponent(session)}/proxy/probe/connect`),
    body: bodyOmitUndefined({ timeout }),
  })
}
