import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaClientConfigProbe } from "../client/wahaClientConfigProbe.js"
import { wahaRequest } from "../client/wahaRequest.js"
import { proxyProbeServerDefaults } from "./proxyProbeServerDefaults.js"
import { proxyProbeWaitBudgetMs } from "./proxyProbeWaitBudgetMs.js"
import type { ProxyHttpResultDTO } from "./proxyHttpResultDTO.js"
import { proxyProbeHttpOptionsSchema, type ProxyProbeHttpOptions } from "./proxyProbeHttpOptionsSchema.js"

/** WAHA · POST /api/proxy/probe/http — a website reached through the proxy, checking credentials and internet access. */
export async function proxyProbeHttp(options: ProxyProbeHttpOptions): PromiseResult<ProxyHttpResultDTO> {
  const op = "proxyProbeHttp"
  const parsed = a.safeParse(proxyProbeHttpOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, proxy, timeout, url, method } = parsed.output
  const budgetMs = proxyProbeWaitBudgetMs(timeout ?? proxyProbeServerDefaults.timeoutMs)
  return wahaRequest<ProxyHttpResultDTO>({
    config: wahaClientConfigProbe(config, budgetMs),
    method: "POST",
    path: wahaPathApi("/proxy/probe/http"),
    body: bodyOmitUndefined({ proxy, timeout, url, method }),
  })
}
