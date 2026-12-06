import { buildCommand, buildRouteMap, type CommandContext } from "@stricli/core"
import { cliConfigFlagParams } from "../../cli/cliConfigFlagParams.js"
import { cliConfigTimeoutSet } from "../../cli/cliConfigTimeoutSet.js"
import { cliFail } from "../../cli/cliFail.js"
import { cliRunApi } from "../../cli/cliRunApi.js"
import { cliScalarFlagParams } from "../../cli/cliScalarFlagParams.js"
import type { ProxyHttpMethod } from "../proxyHttpMethodSchema.js"
import { proxyConfigFlagsParse, type ProxyConfigFlags } from "./proxyConfigFlagsParse.js"
import { proxyInfo } from "../proxyInfo.js"
import { proxyProbeConnect } from "../proxyProbeConnect.js"
import { proxyProbeExitIp } from "../proxyProbeExitIp.js"
import { proxyProbeHttp } from "../proxyProbeHttp.js"
import { proxyProbeWebsocket } from "../proxyProbeWebsocket.js"

type TimeoutFlags = { probeTimeout?: number; timeoutMs?: number }
type SessionlessFlags = { baseUrl?: string; apiKey?: string }

// Global proxy routes are sessionless: they expose no --session flag.
const sessionlessConfigFlagParams = {
  baseUrl: cliConfigFlagParams.baseUrl,
  apiKey: cliConfigFlagParams.apiKey,
}

const proxyFlagParams = {
  proxyServer: cliScalarFlagParams.requiredString("Proxy server as host:port"),
  proxyScheme: cliScalarFlagParams.optionalString("Proxy scheme: http, https, or socks5"),
  proxyUsername: cliScalarFlagParams.optionalString("Proxy username"),
  proxyPasswordEnv: cliScalarFlagParams.optionalString("Name of the env var holding the proxy password"),
}

const timeoutFlagParams = {
  probeTimeout: cliScalarFlagParams.optionalNumber("Server probe wait in ms, 1000-60000 (WAHA default 10000)"),
  timeoutMs: cliScalarFlagParams.optionalNumber("HTTP request timeout in ms for this call (overrides WAHA_TIMEOUT_MS)"),
}

const urlFlag = cliScalarFlagParams.optionalString("Probe target URL (WAHA default when omitted)")

const infoCommand = buildCommand({
  async func(this: CommandContext, flags: SessionlessFlags & ProxyConfigFlags) {
    const proxy = proxyConfigFlagsParse(flags)
    if (!proxy.success) cliFail(proxy)
    const proxyConfig = proxy.data
    await cliRunApi(this, flags, (config) => proxyInfo({ config, proxy: proxyConfig }))
  },
  parameters: { flags: { ...sessionlessConfigFlagParams, ...proxyFlagParams } },
  docs: { brief: "Show the proxy URL without credentials (no network call)" },
})

const probeConnectCommand = buildCommand({
  async func(this: CommandContext, flags: SessionlessFlags & ProxyConfigFlags & TimeoutFlags) {
    const proxy = proxyConfigFlagsParse(flags)
    if (!proxy.success) cliFail(proxy)
    const proxyConfig = proxy.data
    await cliRunApi(this, flags, (config) =>
      proxyProbeConnect({
        config: cliConfigTimeoutSet(config, flags.timeoutMs),
        proxy: proxyConfig,
        timeout: flags.probeTimeout,
      }),
    )
  },
  parameters: { flags: { ...sessionlessConfigFlagParams, ...proxyFlagParams, ...timeoutFlagParams } },
  docs: { brief: "Check that the proxy server accepts connections (credentials are not checked)" },
})

const probeExitIpCommand = buildCommand({
  async func(this: CommandContext, flags: SessionlessFlags & ProxyConfigFlags & TimeoutFlags & { url?: string }) {
    const proxy = proxyConfigFlagsParse(flags)
    if (!proxy.success) cliFail(proxy)
    const proxyConfig = proxy.data
    await cliRunApi(this, flags, (config) =>
      proxyProbeExitIp({
        config: cliConfigTimeoutSet(config, flags.timeoutMs),
        proxy: proxyConfig,
        timeout: flags.probeTimeout,
        url: flags.url,
      }),
    )
  },
  parameters: {
    flags: { ...sessionlessConfigFlagParams, ...proxyFlagParams, ...timeoutFlagParams, url: urlFlag },
  },
  docs: { brief: "Show the IP address the internet sees through the proxy" },
})

const probeHttpCommand = buildCommand({
  async func(
    this: CommandContext,
    flags: SessionlessFlags & ProxyConfigFlags & TimeoutFlags & { url?: string; method?: string },
  ) {
    const proxy = proxyConfigFlagsParse(flags)
    if (!proxy.success) cliFail(proxy)
    const proxyConfig = proxy.data
    await cliRunApi(this, flags, (config) =>
      proxyProbeHttp({
        config: cliConfigTimeoutSet(config, flags.timeoutMs),
        proxy: proxyConfig,
        timeout: flags.probeTimeout,
        url: flags.url,
        method: flags.method as ProxyHttpMethod | undefined,
      }),
    )
  },
  parameters: {
    flags: {
      ...sessionlessConfigFlagParams,
      ...proxyFlagParams,
      ...timeoutFlagParams,
      url: urlFlag,
      method: cliScalarFlagParams.optionalString("HTTP method: GET or HEAD (WAHA default HEAD)"),
    },
  },
  docs: { brief: "Request a website through the proxy; checks credentials and internet access" },
})

const probeWebsocketCommand = buildCommand({
  async func(
    this: CommandContext,
    flags: SessionlessFlags &
      ProxyConfigFlags &
      TimeoutFlags & { url?: string; duration?: number; pingInterval?: number },
  ) {
    const proxy = proxyConfigFlagsParse(flags)
    if (!proxy.success) cliFail(proxy)
    const proxyConfig = proxy.data
    await cliRunApi(this, flags, (config) =>
      proxyProbeWebsocket({
        config: cliConfigTimeoutSet(config, flags.timeoutMs),
        proxy: proxyConfig,
        timeout: flags.probeTimeout,
        url: flags.url,
        duration: flags.duration,
        pingInterval: flags.pingInterval,
      }),
    )
  },
  parameters: {
    flags: {
      ...sessionlessConfigFlagParams,
      ...proxyFlagParams,
      ...timeoutFlagParams,
      url: urlFlag,
      duration: cliScalarFlagParams.optionalNumber("Hold the WebSocket open for this many ms, 1000-600000"),
      pingInterval: cliScalarFlagParams.optionalNumber("Send a message every N ms, 0-600000 (0 stays idle)"),
    },
  },
  docs: { brief: "Hold a WebSocket open through the proxy for a duration" },
})

export const proxyCommands = buildRouteMap({
  routes: {
    info: infoCommand,
    "probe-connect": probeConnectCommand,
    "probe-exit-ip": probeExitIpCommand,
    "probe-http": probeHttpCommand,
    "probe-websocket": probeWebsocketCommand,
  },
  docs: { brief: "Proxy diagnostics (global, body carries the proxy config)" },
})
