import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaClientConfigProbe } from "../client/wahaClientConfigProbe.js"
import { wahaRequest } from "../client/wahaRequest.js"
import { proxyProbeServerDefaults } from "./proxyProbeServerDefaults.js"
import { proxyProbeWaitBudgetMs } from "./proxyProbeWaitBudgetMs.js"
import type { ProxyConnectResultDTO } from "./proxyConnectResultDTO.js"
import { proxyProbeConnectOptionsSchema, type ProxyProbeConnectOptions } from "./proxyProbeConnectOptionsSchema.js"

/** WAHA · POST /api/proxy/probe/connect — is the proxy server reachable; credentials are not checked. */
export async function proxyProbeConnect(options: ProxyProbeConnectOptions): PromiseResult<ProxyConnectResultDTO> {
  const op = "proxyProbeConnect"
  const parsed = a.safeParse(proxyProbeConnectOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, proxy, timeout } = parsed.output
  const budgetMs = proxyProbeWaitBudgetMs(timeout ?? proxyProbeServerDefaults.timeoutMs)
  return wahaRequest<ProxyConnectResultDTO>({
    config: wahaClientConfigProbe(config, budgetMs),
    method: "POST",
    path: wahaPathApi("/proxy/probe/connect"),
    body: bodyOmitUndefined({ proxy, timeout }),
  })
}
