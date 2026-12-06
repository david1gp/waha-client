import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaRequest } from "../client/wahaRequest.js"
import type { ProxyInfoDTO } from "./proxyInfoDTO.js"
import { proxyOptionsSchema, type ProxyOptions } from "./proxyOptionsSchema.js"

/** WAHA-local · POST /api/proxy/info — the proxy URL without credentials; no network call. */
export async function proxyInfo(options: ProxyOptions): PromiseResult<ProxyInfoDTO> {
  const op = "proxyInfo"
  const parsed = a.safeParse(proxyOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, proxy } = parsed.output
  return wahaRequest<ProxyInfoDTO>({
    config,
    method: "POST",
    path: wahaPathApi("/proxy/info"),
    body: bodyOmitUndefined({ proxy }),
  })
}
