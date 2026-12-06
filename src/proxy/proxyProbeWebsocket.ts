import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaClientConfigProbe } from "../client/wahaClientConfigProbe.js"
import { wahaRequest } from "../client/wahaRequest.js"
import { proxyProbeServerDefaults } from "./proxyProbeServerDefaults.js"
import { proxyProbeWaitBudgetMs } from "./proxyProbeWaitBudgetMs.js"
import type { ProxyWebSocketResultDTO } from "./proxyWebSocketResultDTO.js"
import {
  proxyProbeWebsocketOptionsSchema,
  type ProxyProbeWebsocketOptions,
} from "./proxyProbeWebsocketOptionsSchema.js"

/** WAHA · POST /api/proxy/probe/websocket — holds a WebSocket open through the proxy for the duration. */
export async function proxyProbeWebsocket(options: ProxyProbeWebsocketOptions): PromiseResult<ProxyWebSocketResultDTO> {
  const op = "proxyProbeWebsocket"
  const parsed = a.safeParse(proxyProbeWebsocketOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, proxy, timeout, url, duration, pingInterval } = parsed.output
  const budgetMs = proxyProbeWaitBudgetMs(
    timeout ?? proxyProbeServerDefaults.timeoutMs,
    duration ?? proxyProbeServerDefaults.durationMs,
  )
  return wahaRequest<ProxyWebSocketResultDTO>({
    config: wahaClientConfigProbe(config, budgetMs),
    method: "POST",
    path: wahaPathApi("/proxy/probe/websocket"),
    body: bodyOmitUndefined({ proxy, timeout, url, duration, pingInterval }),
  })
}
