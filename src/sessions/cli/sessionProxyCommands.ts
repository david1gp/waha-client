import { buildCommand, buildRouteMap, type CommandContext } from "@stricli/core"
import { cliConfigFlagParams } from "../../cli/cliConfigFlagParams.js"
import type { CliConfigFlags } from "../../cli/cliConfigFlags.js"
import { cliConfigTimeoutSet } from "../../cli/cliConfigTimeoutSet.js"
import { cliRunApi } from "../../cli/cliRunApi.js"
import { cliScalarFlagParams } from "../../cli/cliScalarFlagParams.js"
import type { ProxyHttpMethod } from "../../proxy/proxyHttpMethodSchema.js"
import { sessionProxyInfo } from "../sessionProxyInfo.js"
import { sessionProxyProbeConnect } from "../sessionProxyProbeConnect.js"
import { sessionProxyProbeExitIp } from "../sessionProxyProbeExitIp.js"
import { sessionProxyProbeHttp } from "../sessionProxyProbeHttp.js"
import { sessionProxyProbeWebsocket } from "../sessionProxyProbeWebsocket.js"

type TimeoutFlags = { probeTimeout?: number; timeoutMs?: number }

const timeoutFlagParams = {
  probeTimeout: cliScalarFlagParams.optionalNumber("Server probe wait in ms, 1000-60000 (WAHA default 10000)"),
  timeoutMs: cliScalarFlagParams.optionalNumber("HTTP request timeout in ms for this call (overrides WAHA_TIMEOUT_MS)"),
}

const urlFlag = cliScalarFlagParams.optionalString("Probe target URL (WAHA default when omitted)")

const infoCommand = buildCommand({
  async func(this: CommandContext, flags: CliConfigFlags) {
    await cliRunApi(this, flags, (config) => sessionProxyInfo({ config, session: flags.session }))
  },
  parameters: { flags: { ...cliConfigFlagParams } },
  docs: { brief: "Show the session proxy URL without credentials (no network call)" },
})

const probeConnectCommand = buildCommand({
  async func(this: CommandContext, flags: CliConfigFlags & TimeoutFlags) {
    await cliRunApi(this, flags, (config) =>
      sessionProxyProbeConnect({
        config: cliConfigTimeoutSet(config, flags.timeoutMs),
        session: flags.session,
        timeout: flags.probeTimeout,
      }),
    )
  },
  parameters: { flags: { ...cliConfigFlagParams, ...timeoutFlagParams } },
  docs: { brief: "Check that the session's proxy server accepts connections" },
})

const probeExitIpCommand = buildCommand({
  async func(this: CommandContext, flags: CliConfigFlags & TimeoutFlags & { url?: string }) {
    await cliRunApi(this, flags, (config) =>
      sessionProxyProbeExitIp({
        config: cliConfigTimeoutSet(config, flags.timeoutMs),
        session: flags.session,
        timeout: flags.probeTimeout,
        url: flags.url,
      }),
    )
  },
  parameters: { flags: { ...cliConfigFlagParams, ...timeoutFlagParams, url: urlFlag } },
  docs: { brief: "Show the IP address the internet sees through the session's proxy" },
})

const probeHttpCommand = buildCommand({
  async func(this: CommandContext, flags: CliConfigFlags & TimeoutFlags & { url?: string; method?: string }) {
    await cliRunApi(this, flags, (config) =>
      sessionProxyProbeHttp({
        config: cliConfigTimeoutSet(config, flags.timeoutMs),
        session: flags.session,
        timeout: flags.probeTimeout,
        url: flags.url,
        method: flags.method as ProxyHttpMethod | undefined,
      }),
    )
  },
  parameters: {
    flags: {
      ...cliConfigFlagParams,
      ...timeoutFlagParams,
      url: urlFlag,
      method: cliScalarFlagParams.optionalString("HTTP method: GET or HEAD (WAHA default HEAD)"),
    },
  },
  docs: { brief: "Request a website through the session's proxy" },
})

const probeWebsocketCommand = buildCommand({
  async func(
    this: CommandContext,
    flags: CliConfigFlags & TimeoutFlags & { url?: string; duration?: number; pingInterval?: number },
  ) {
    await cliRunApi(this, flags, (config) =>
      sessionProxyProbeWebsocket({
        config: cliConfigTimeoutSet(config, flags.timeoutMs),
        session: flags.session,
        timeout: flags.probeTimeout,
        url: flags.url,
        duration: flags.duration,
        pingInterval: flags.pingInterval,
      }),
    )
  },
  parameters: {
    flags: {
      ...cliConfigFlagParams,
      ...timeoutFlagParams,
      url: urlFlag,
      duration: cliScalarFlagParams.optionalNumber("Hold the WebSocket open for this many ms, 1000-600000"),
      pingInterval: cliScalarFlagParams.optionalNumber("Send a message every N ms, 0-600000 (0 stays idle)"),
    },
  },
  docs: { brief: "Hold a WebSocket open through the session's proxy" },
})

export const sessionProxyCommands = buildRouteMap({
  routes: {
    info: infoCommand,
    "probe-connect": probeConnectCommand,
    "probe-exit-ip": probeExitIpCommand,
    "probe-http": probeHttpCommand,
    "probe-websocket": probeWebsocketCommand,
  },
  docs: { brief: "Session proxy diagnostics (uses the session's own proxy config)" },
})
