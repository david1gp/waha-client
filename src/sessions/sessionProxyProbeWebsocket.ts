import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import type { ProxyWebSocketResultDTO } from "../proxy/proxyWebSocketResultDTO.js"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaRequest } from "../client/wahaRequest.js"
import {
  sessionProxyProbeWebsocketOptionsSchema,
  type SessionProxyProbeWebsocketOptions,
} from "./sessionProxyProbeWebsocketOptionsSchema.js"
import { sessionResolveName } from "./sessionResolveName.js"

/** WAHA · POST /api/sessions/{session}/proxy/probe/websocket — holds a WebSocket open through the session's proxy. */
export async function sessionProxyProbeWebsocket(
  options: SessionProxyProbeWebsocketOptions,
): PromiseResult<ProxyWebSocketResultDTO> {
  const op = "sessionProxyProbeWebsocket"
  const parsed = a.safeParse(sessionProxyProbeWebsocketOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, timeout, url, duration, pingInterval } = parsed.output
  const session = sessionResolveName(parsed.output.session, config.session)
  if (!session) return createResultError(op, "session is required (options.session or config.session)")

  return wahaRequest<ProxyWebSocketResultDTO>({
    config,
    method: "POST",
    path: wahaPathApi(`/sessions/${encodeURIComponent(session)}/proxy/probe/websocket`),
    body: bodyOmitUndefined({ timeout, url, duration, pingInterval }),
  })
}
