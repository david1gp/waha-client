import { afterEach, describe, expect, mock, test } from "bun:test"
import { wahaClientConfig } from "../src/client/wahaClientConfig.js"
import { proxyInfo } from "../src/proxy/proxyInfo.js"
import { proxyProbeConnect } from "../src/proxy/proxyProbeConnect.js"
import { proxyProbeExitIp } from "../src/proxy/proxyProbeExitIp.js"
import { proxyProbeHttp } from "../src/proxy/proxyProbeHttp.js"
import { proxyProbeWebsocket } from "../src/proxy/proxyProbeWebsocket.js"
import { sessionProxyInfo } from "../src/sessions/sessionProxyInfo.js"
import { sessionProxyProbeConnect } from "../src/sessions/sessionProxyProbeConnect.js"
import { sessionProxyProbeExitIp } from "../src/sessions/sessionProxyProbeExitIp.js"
import { sessionProxyProbeHttp } from "../src/sessions/sessionProxyProbeHttp.js"
import { sessionProxyProbeWebsocket } from "../src/sessions/sessionProxyProbeWebsocket.js"

const proxy = { scheme: "socks5" as const, server: "proxy.example.com:1080", username: "u", password: "p" }
const okError = null

function mockFetchJson(body: unknown, status = 200) {
  const fetchMock = mock(async () => {
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
  })
  globalThis.fetch = fetchMock as unknown as typeof fetch
  return fetchMock
}

function lastCall(fetchMock: ReturnType<typeof mock>) {
  const calls = fetchMock.mock.calls
  expect(calls.length).toBe(1)
  const [url, init] = calls[0] as [string, RequestInit]
  return { url, init, body: init.body === undefined ? undefined : JSON.parse(init.body as string) }
}

function configOf(session?: string) {
  const r = wahaClientConfig({ baseUrl: "http://localhost:3000/", apiKey: "k", session })
  if (!r.success) throw new Error("config invalid")
  return r.data
}

describe("proxyApi (global /api/proxy)", () => {
  const originalFetch = globalThis.fetch

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  test("proxyInfo POST /api/proxy/info with proxy body and decodes ProxyInfoDTO", async () => {
    const fetchMock = mockFetchJson({ source: "request", url: "socks5://proxy.example.com:1080", username: "u" })
    const r = await proxyInfo({ config: configOf(), proxy })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual({ source: "request", url: "socks5://proxy.example.com:1080", username: "u" })

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/proxy/info")
    expect(init.method).toBe("POST")
    expect((init.headers as Record<string, string>)["X-Api-Key"]).toBe("k")
    expect(body).toEqual({ proxy })
  })

  test("proxyProbeConnect POST /api/proxy/probe/connect sends timeout and decodes ok result", async () => {
    const result = { ok: true, latency: 45, address: "203.0.113.5", port: 1080, error: okError }
    const fetchMock = mockFetchJson(result)
    const r = await proxyProbeConnect({ config: configOf(), proxy, timeout: 5000 })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual(result)

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/proxy/probe/connect")
    expect(init.method).toBe("POST")
    expect(body).toEqual({ proxy, timeout: 5000 })
  })

  test("proxyProbeConnect omits undefined timeout and returns probe failure as ok=false data", async () => {
    const result = {
      ok: false,
      latency: null,
      address: null,
      port: null,
      error: { code: "PROXY_CONNECTION_REFUSED", message: "refused" },
    }
    const fetchMock = mockFetchJson(result)
    const r = await proxyProbeConnect({ config: configOf(), proxy })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.error?.code).toBe("PROXY_CONNECTION_REFUSED")

    const { body } = lastCall(fetchMock)
    expect(body).toEqual({ proxy })
  })

  test("proxyProbeExitIp POST /api/proxy/probe/exit-ip sends url and timeout", async () => {
    const result = { ok: true, ip: "203.0.113.10", url: "https://ifconfig.me/ip", error: okError }
    const fetchMock = mockFetchJson(result)
    const r = await proxyProbeExitIp({ config: configOf(), proxy, url: "https://ifconfig.me/ip", timeout: 8000 })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual(result)

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/proxy/probe/exit-ip")
    expect(init.method).toBe("POST")
    expect(body).toEqual({ proxy, timeout: 8000, url: "https://ifconfig.me/ip" })
  })

  test("proxyProbeHttp POST /api/proxy/probe/http sends method, url and decodes result", async () => {
    const result = {
      ok: true,
      url: "https://web.whatsapp.com/",
      method: "HEAD" as const,
      status: 200,
      latency: 230,
      body: "",
      error: okError,
    }
    const fetchMock = mockFetchJson(result)
    const r = await proxyProbeHttp({ config: configOf(), proxy, url: "https://web.whatsapp.com/", method: "HEAD" })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual(result)

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/proxy/probe/http")
    expect(init.method).toBe("POST")
    expect(body).toEqual({ proxy, url: "https://web.whatsapp.com/", method: "HEAD" })
  })

  test("proxyProbeWebsocket POST /api/proxy/probe/websocket sends duration and pingInterval", async () => {
    const result = {
      ok: true,
      url: "wss://echo.websocket.org",
      duration: 40000,
      sent: 1,
      received: 1,
      error: okError,
    }
    const fetchMock = mockFetchJson(result)
    const r = await proxyProbeWebsocket({
      config: configOf(),
      proxy,
      url: "wss://echo.websocket.org",
      duration: 40000,
      pingInterval: 0,
    })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual(result)

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/proxy/probe/websocket")
    expect(init.method).toBe("POST")
    expect(body).toEqual({ proxy, url: "wss://echo.websocket.org", duration: 40000, pingInterval: 0 })
  })

  test("proxy scheme is sent in the body when set", async () => {
    const fetchMock = mockFetchJson({ ok: true, latency: 1, address: "x", port: 1, error: okError })
    await proxyProbeConnect({ config: configOf(), proxy: { server: "h:1", scheme: "https" } })
    const { body } = lastCall(fetchMock)
    expect(body).toEqual({ proxy: { server: "h:1", scheme: "https" } })
  })

  test("invalid proxy scheme returns ResultErr without calling fetch", async () => {
    const fetchMock = mockFetchJson({})
    const r = await proxyInfo({ config: configOf(), proxy: { server: "h:1", scheme: "ftp" } as never })
    expect(r.success).toBe(false)
    if (!r.success) expect(r.op).toBe("proxyInfo")
    expect(fetchMock.mock.calls.length).toBe(0)
  })

  test("out-of-range timeout returns ResultErr without calling fetch", async () => {
    const fetchMock = mockFetchJson({})
    const r = await proxyProbeConnect({ config: configOf(), proxy, timeout: 500 })
    expect(r.success).toBe(false)
    expect(fetchMock.mock.calls.length).toBe(0)
  })
})

describe("proxyApi (per-session /api/sessions/{session}/proxy)", () => {
  const originalFetch = globalThis.fetch

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  test("sessionProxyInfo POST /api/sessions/{session}/proxy/info without body", async () => {
    const fetchMock = mockFetchJson({ source: "session", url: "http://proxy.example.com:3128", username: null })
    const r = await sessionProxyInfo({ config: configOf(), session: "my session" })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual({ source: "session", url: "http://proxy.example.com:3128", username: null })

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/sessions/my%20session/proxy/info")
    expect(init.method).toBe("POST")
    expect(body).toBeUndefined()
  })

  test("sessionProxyInfo uses config.session when session omitted", async () => {
    const fetchMock = mockFetchJson({ source: "environment", url: "http://e:1", username: null })
    const r = await sessionProxyInfo({ config: configOf("default") })
    expect(r.success).toBe(true)
    const { url } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/sessions/default/proxy/info")
  })

  test("sessionProxyProbeConnect POST /api/sessions/{session}/proxy/probe/connect with timeout", async () => {
    const result = { ok: true, latency: 12, address: "1.2.3.4", port: 3128, error: okError }
    const fetchMock = mockFetchJson(result)
    const r = await sessionProxyProbeConnect({ config: configOf(), session: "s1", timeout: 3000 })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual(result)

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/sessions/s1/proxy/probe/connect")
    expect(init.method).toBe("POST")
    expect(body).toEqual({ timeout: 3000 })
  })

  test("sessionProxyProbeExitIp POST /api/sessions/{session}/proxy/probe/exit-ip", async () => {
    const result = {
      ok: false,
      ip: null,
      url: "https://ifconfig.me/ip",
      error: { code: "PROXY_TIMEOUT" as const, message: "t" },
    }
    const fetchMock = mockFetchJson(result)
    const r = await sessionProxyProbeExitIp({ config: configOf(), session: "s1", url: "https://ifconfig.me/ip" })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual(result)

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/sessions/s1/proxy/probe/exit-ip")
    expect(init.method).toBe("POST")
    expect(body).toEqual({ url: "https://ifconfig.me/ip" })
  })

  test("sessionProxyProbeHttp POST /api/sessions/{session}/proxy/probe/http sends method", async () => {
    const result = {
      ok: true,
      url: "https://web.whatsapp.com/",
      method: "GET" as const,
      status: 200,
      latency: 99,
      body: "<html>",
      error: okError,
    }
    const fetchMock = mockFetchJson(result)
    const r = await sessionProxyProbeHttp({ config: configOf(), session: "s1", method: "GET" })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual(result)

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/sessions/s1/proxy/probe/http")
    expect(init.method).toBe("POST")
    expect(body).toEqual({ method: "GET" })
  })

  test("sessionProxyProbeWebsocket POST /api/sessions/{session}/proxy/probe/websocket", async () => {
    const result = {
      ok: true,
      url: "wss://echo.websocket.org",
      duration: 40000,
      sent: 10,
      received: 10,
      error: okError,
    }
    const fetchMock = mockFetchJson(result)
    const r = await sessionProxyProbeWebsocket({
      config: configOf(),
      session: "s1",
      duration: 40000,
      pingInterval: 30000,
    })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data).toEqual(result)

    const { url, init, body } = lastCall(fetchMock)
    expect(url).toBe("http://localhost:3000/api/sessions/s1/proxy/probe/websocket")
    expect(init.method).toBe("POST")
    expect(body).toEqual({ duration: 40000, pingInterval: 30000 })
  })

  test("session proxy ops return ResultErr when session is missing, without calling fetch", async () => {
    const fetchMock = mockFetchJson({})
    const r = await sessionProxyInfo({ config: configOf() })
    expect(r.success).toBe(false)
    if (!r.success) expect(r.op).toBe("sessionProxyInfo")
    expect(fetchMock.mock.calls.length).toBe(0)
  })

  test("session proxy probe rejects out-of-range websocket duration without calling fetch", async () => {
    const fetchMock = mockFetchJson({})
    const r = await sessionProxyProbeWebsocket({ config: configOf(), session: "s1", duration: 10 })
    expect(r.success).toBe(false)
    expect(fetchMock.mock.calls.length).toBe(0)
  })
})
