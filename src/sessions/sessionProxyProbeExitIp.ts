import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import type { ProxyExitIpResultDTO } from "../proxy/proxyExitIpResultDTO.js"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaRequest } from "../client/wahaRequest.js"
import {
  sessionProxyProbeExitIpOptionsSchema,
  type SessionProxyProbeExitIpOptions,
} from "./sessionProxyProbeExitIpOptionsSchema.js"
import { sessionResolveName } from "./sessionResolveName.js"

/** WAHA · POST /api/sessions/{session}/proxy/probe/exit-ip — the IP address the internet sees behind the session's proxy. */
export async function sessionProxyProbeExitIp(
  options: SessionProxyProbeExitIpOptions,
): PromiseResult<ProxyExitIpResultDTO> {
  const op = "sessionProxyProbeExitIp"
  const parsed = a.safeParse(sessionProxyProbeExitIpOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, timeout, url } = parsed.output
  const session = sessionResolveName(parsed.output.session, config.session)
  if (!session) return createResultError(op, "session is required (options.session or config.session)")

  return wahaRequest<ProxyExitIpResultDTO>({
    config,
    method: "POST",
    path: wahaPathApi(`/sessions/${encodeURIComponent(session)}/proxy/probe/exit-ip`),
    body: bodyOmitUndefined({ timeout, url }),
  })
}
