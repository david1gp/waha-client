import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test"
import { wahaClientConfig } from "../src/client/wahaClientConfig.js"
import type { WahaClientConfigInput } from "../src/client/wahaClientConfigSchema.js"
import { proxyProbeConnect } from "../src/proxy/proxyProbeConnect.js"
import { proxyProbeHttp } from "../src/proxy/proxyProbeHttp.js"
import { proxyProbeWebsocket } from "../src/proxy/proxyProbeWebsocket.js"
import { sessionProxyProbeWebsocket } from "../src/sessions/sessionProxyProbeWebsocket.js"

const proxy = { scheme: "socks5" as const, server: "proxy.example.com:1080" }
const realSetTimeout = globalThis.setTimeout
const realClearTimeout = globalThis.clearTimeout
const originalFetch = globalThis.fetch

// Records the delay of every timer the client schedules; the real timer is a no-op so nothing waits
let recordedDelays: number[] = []

function configOf(input: Partial<WahaClientConfigInput> = {}) {
  const r = wahaClientConfig({ baseUrl: "http://localhost:3000", apiKey: "k", ...input })
  if (!r.success) throw new Error("config invalid")
  return r.data
}

function mockFetchOk(body: unknown) {
  const fetchMock = mock(async () => new Response(JSON.stringify(body), { status: 200 }))
  globalThis.fetch = fetchMock as unknown as typeof fetch
  return fetchMock
}

beforeEach(() => {
  recordedDelays = []
  globalThis.setTimeout = ((_fn: () => void, ms?: number) => {
    recordedDelays.push(ms ?? 0)
    return realSetTimeout(() => {}, 0)
  }) as unknown as typeof setTimeout
  globalThis.clearTimeout = realClearTimeout
})

afterEach(() => {
  globalThis.setTimeout = realSetTimeout
  globalThis.fetch = originalFetch
})

describe("proxy probe client abort budget", () => {
  test("websocket probe with default timeout and duration gets 10 s handshake + 40 s hold + margin", async () => {
    mockFetchOk({ ok: true, alive: 40000, sent: 0, received: 0 })
    await proxyProbeWebsocket({ config: configOf(), proxy, url: "wss://echo.example.com" })
    expect(recordedDelays).toEqual([55_000])
  })

  test("websocket probe with explicit long timeout and duration gets their sum plus margin", async () => {
    mockFetchOk({ ok: true, alive: 600000, sent: 0, received: 0 })
    await proxyProbeWebsocket({
      config: configOf(),
      proxy,
      url: "wss://echo.example.com",
      timeout: 60_000,
      duration: 600_000,
    })
    expect(recordedDelays).toEqual([665_000])
  })

  test("session websocket probe uses the same budget for its default duration", async () => {
    mockFetchOk({ ok: true, alive: 40000, sent: 0, received: 0 })
    await sessionProxyProbeWebsocket({ config: configOf({ session: "default" }), url: "wss://echo.example.com" })
    expect(recordedDelays).toEqual([55_000])
  })

  test("connect probe with a short wait keeps the 30 s client default as floor", async () => {
    mockFetchOk({ ok: true, latency: 5, address: "203.0.113.5", port: 1080, error: null })
    await proxyProbeConnect({ config: configOf(), proxy, timeout: 1000 })
    expect(recordedDelays).toEqual([30_000])
  })

  test("probe with explicit timeout above 30 s gets timeout plus margin", async () => {
    mockFetchOk({ ok: true, latency: 5, address: "203.0.113.5", port: 1080, error: null })
    await proxyProbeHttp({ config: configOf(), proxy, url: "https://example.com", timeout: 45_000 })
    expect(recordedDelays).toEqual([50_000])
  })

  test("explicit config.timeoutMs overrides the derived probe budget", async () => {
    mockFetchOk({ ok: true, alive: 40000, sent: 0, received: 0 })
    await proxyProbeWebsocket({ config: configOf({ timeoutMs: 5_000 }), proxy, url: "wss://echo.example.com" })
    expect(recordedDelays).toEqual([5_000])
  })
})

describe("proxy probe attempts", () => {
  test("network failure is not retried for a probe even when config.retries is set", async () => {
    const fetchMock = mock(async () => {
      throw new TypeError("fetch failed")
    })
    globalThis.fetch = fetchMock as unknown as typeof fetch
    const r = await proxyProbeWebsocket({ config: configOf({ retries: 3 }), proxy, url: "wss://echo.example.com" })
    expect(fetchMock.mock.calls.length).toBe(1)
    expect(r.success).toBe(false)
  })

  test("5xx answer is not retried for a probe even when config.retries is set", async () => {
    const fetchMock = mock(async () => new Response(JSON.stringify({ message: "boom" }), { status: 503 }))
    globalThis.fetch = fetchMock as unknown as typeof fetch
    const r = await proxyProbeHttp({ config: configOf({ retries: 2 }), proxy, url: "https://example.com" })
    expect(fetchMock.mock.calls.length).toBe(1)
    expect(r.success).toBe(false)
  })
})
