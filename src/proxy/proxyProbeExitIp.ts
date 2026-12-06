import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaClientConfigProbe } from "../client/wahaClientConfigProbe.js"
import { wahaRequest } from "../client/wahaRequest.js"
import { proxyProbeServerDefaults } from "./proxyProbeServerDefaults.js"
import { proxyProbeWaitBudgetMs } from "./proxyProbeWaitBudgetMs.js"
import type { ProxyExitIpResultDTO } from "./proxyExitIpResultDTO.js"
import { proxyProbeExitIpOptionsSchema, type ProxyProbeExitIpOptions } from "./proxyProbeExitIpOptionsSchema.js"

/** WAHA · POST /api/proxy/probe/exit-ip — the IP address the internet sees behind the proxy. */
export async function proxyProbeExitIp(options: ProxyProbeExitIpOptions): PromiseResult<ProxyExitIpResultDTO> {
  const op = "proxyProbeExitIp"
  const parsed = a.safeParse(proxyProbeExitIpOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, proxy, timeout, url } = parsed.output
  const budgetMs = proxyProbeWaitBudgetMs(timeout ?? proxyProbeServerDefaults.timeoutMs)
  return wahaRequest<ProxyExitIpResultDTO>({
    config: wahaClientConfigProbe(config, budgetMs),
    method: "POST",
    path: wahaPathApi("/proxy/probe/exit-ip"),
    body: bodyOmitUndefined({ proxy, timeout, url }),
  })
}
