import { describe, expect, test } from "bun:test"
import { join } from "node:path"

const cliPath = join(import.meta.dir, "../src/cli.ts")
const PASSWORD_ENV = "WAHA_TEST_PROXY_PASSWORD"
const PASSWORD = "test-only-password"

type RequestRecord = { method: string; path: string; apiKey: string | null; body: unknown }
type MockOptions = { delayMs?: number; response?: unknown }

async function runCli(
  args: string[],
  env: Record<string, string> = {},
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  const proc = Bun.spawn(["bun", "run", cliPath, ...args], {
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env, ...env },
  })
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ])
  return { stdout, stderr, exitCode }
}

async function withMockApi<T>(
  options: MockOptions,
  callback: (baseUrl: string, requests: RequestRecord[]) => Promise<T>,
): Promise<T> {
  const requests: RequestRecord[] = []
  const server = Bun.serve({
    port: 0,
    async fetch(request) {
      const url = new URL(request.url)
      const text = await request.text()
      requests.push({
        method: request.method,
        path: url.pathname,
        apiKey: request.headers.get("X-Api-Key"),
        body: text === "" ? undefined : JSON.parse(text),
      })
      if (options.delayMs !== undefined) await Bun.sleep(options.delayMs)
      return Response.json(options.response ?? { ok: true, error: null })
    },
  })
  try {
    return await callback(`http://127.0.0.1:${server.port}`, requests)
  } finally {
    await server.stop(true)
  }
}

const probeFailure = {
  ok: false,
  error: { code: "PROXY_AUTH_FAILED", message: "Proxy rejected the credentials" },
  url: "https://example.com",
  method: "HEAD",
  status: null,
  latency: null,
  body: null,
}

describe("proxy CLI (global /api/proxy)", () => {
  test("lists info and all four probe commands under proxy --help", async () => {
    const result = await runCli(["proxy", "--help"])
    expect(result.exitCode).toBe(0)
    for (const route of ["info", "probe-connect", "probe-exit-ip", "probe-http", "probe-websocket"]) {
      expect(result.stdout).toContain(route)
    }
  })

  test("global proxy commands are sessionless and do not advertise --session", async () => {
    const results = await Promise.all(
      ["info", "probe-connect", "probe-exit-ip", "probe-http", "probe-websocket"].map((route) =>
        runCli(["proxy", route, "--help"]),
      ),
    )
    for (const result of results) {
      expect(result.exitCode).toBe(0)
      expect(result.stdout).not.toMatch(/--session(?:\s|\]|$)/)
    }
  })

  test("proxy info posts the proxy body with the password read from the named env var", async () => {
    await withMockApi(
      { response: { source: "request", url: "socks5://proxy.example.com:1080", username: "u" } },
      async (baseUrl, requests) => {
        const result = await runCli(
          [
            "proxy",
            "info",
            "--baseUrl",
            baseUrl,
            "--apiKey",
            "k",
            "--proxyServer",
            "proxy.example.com:1080",
            "--proxyScheme",
            "socks5",
            "--proxyUsername",
            "u",
            "--proxyPasswordEnv",
            PASSWORD_ENV,
          ],
          { [PASSWORD_ENV]: PASSWORD },
        )
        expect(result.exitCode).toBe(0)
        expect(JSON.parse(result.stdout)).toEqual({
          source: "request",
          url: "socks5://proxy.example.com:1080",
          username: "u",
        })
        expect(requests).toEqual([
          {
            method: "POST",
            path: "/api/proxy/info",
            apiKey: "k",
            body: {
              proxy: { scheme: "socks5", server: "proxy.example.com:1080", username: "u", password: PASSWORD },
            },
          },
        ])
      },
    )
  })

  test("probe-connect sends the server probe timeout in the body", async () => {
    await withMockApi(
      { response: { ok: true, error: null, latency: 12, address: "203.0.113.5", port: 1080 } },
      async (baseUrl, requests) => {
        const result = await runCli([
          "proxy",
          "probe-connect",
          "--baseUrl",
          baseUrl,
          "--proxyServer",
          "proxy.example.com:1080",
          "--probeTimeout",
          "5000",
        ])
        expect(result.exitCode).toBe(0)
        expect(requests).toEqual([
          {
            method: "POST",
            path: "/api/proxy/probe/connect",
            apiKey: null,
            body: { proxy: { server: "proxy.example.com:1080" }, timeout: 5000 },
          },
        ])
      },
    )
  })

  test("probe-http returns ok:false probe failures as data with exit code 0", async () => {
    await withMockApi({ response: probeFailure }, async (baseUrl, requests) => {
      const result = await runCli(
        [
          "proxy",
          "probe-http",
          "--baseUrl",
          baseUrl,
          "--proxyServer",
          "proxy.example.com:1080",
          "--proxyUsername",
          "u",
          "--proxyPasswordEnv",
          PASSWORD_ENV,
          "--url",
          "https://example.com",
          "--method",
          "HEAD",
        ],
        { [PASSWORD_ENV]: PASSWORD },
      )
      expect(result.exitCode).toBe(0)
      expect(JSON.parse(result.stdout)).toEqual(probeFailure)
      expect(requests[0]?.path).toBe("/api/proxy/probe/http")
      expect(requests[0]?.body).toEqual({
        proxy: { server: "proxy.example.com:1080", username: "u", password: PASSWORD },
        url: "https://example.com",
        method: "HEAD",
      })
    })
  })

  test("probe-exit-ip forwards the url and probe timeout", async () => {
    await withMockApi(
      { response: { ok: true, error: null, ip: "203.0.113.5", url: "https://api.example.com/ip" } },
      async (baseUrl, requests) => {
        const result = await runCli([
          "proxy",
          "probe-exit-ip",
          "--baseUrl",
          baseUrl,
          "--proxyServer",
          "proxy.example.com:1080",
          "--url",
          "https://api.example.com/ip",
          "--probeTimeout",
          "8000",
        ])
        expect(result.exitCode).toBe(0)
        expect(requests[0]).toEqual({
          method: "POST",
          path: "/api/proxy/probe/exit-ip",
          apiKey: null,
          body: { proxy: { server: "proxy.example.com:1080" }, timeout: 8000, url: "https://api.example.com/ip" },
        })
      },
    )
  })

  test("probe-websocket forwards duration and pingInterval", async () => {
    await withMockApi(
      { response: { ok: true, error: null, url: "wss://example.com/ws", duration: 5000, sent: 0, received: 0 } },
      async (baseUrl, requests) => {
        const result = await runCli([
          "proxy",
          "probe-websocket",
          "--baseUrl",
          baseUrl,
          "--proxyServer",
          "proxy.example.com:1080",
          "--url",
          "wss://example.com/ws",
          "--duration",
          "5000",
          "--pingInterval",
          "0",
        ])
        expect(result.exitCode).toBe(0)
        expect(requests[0]?.path).toBe("/api/proxy/probe/websocket")
        expect(requests[0]?.body).toEqual({
          proxy: { server: "proxy.example.com:1080" },
          url: "wss://example.com/ws",
          duration: 5000,
          pingInterval: 0,
        })
      },
    )
  })

  test("--timeoutMs overrides the HTTP request timeout for the call", async () => {
    await withMockApi(
      { delayMs: 400, response: { ok: true, error: null, latency: 1, address: null, port: null } },
      async (baseUrl) => {
        const result = await runCli([
          "proxy",
          "probe-connect",
          "--baseUrl",
          baseUrl,
          "--proxyServer",
          "proxy.example.com:1080",
          "--timeoutMs",
          "50",
        ])
        expect(result.exitCode).toBe(1)
        expect(result.stderr).toContain("The operation was aborted")
      },
    )
  })

  test("fails before any request when the password env var is unset", async () => {
    await withMockApi({}, async (baseUrl, requests) => {
      const result = await runCli([
        "proxy",
        "info",
        "--baseUrl",
        baseUrl,
        "--proxyServer",
        "proxy.example.com:1080",
        "--proxyPasswordEnv",
        "WAHA_TEST_PROXY_UNSET",
      ])
      expect(result.exitCode).toBe(1)
      expect(result.stderr).toContain("WAHA_TEST_PROXY_UNSET is not set or empty")
      expect(requests).toEqual([])
    })
  })

  test("rejects an unknown proxy scheme before any request", async () => {
    await withMockApi({}, async (baseUrl, requests) => {
      const result = await runCli([
        "proxy",
        "info",
        "--baseUrl",
        baseUrl,
        "--proxyServer",
        "proxy.example.com:1080",
        "--proxyScheme",
        "ftp",
      ])
      expect(result.exitCode).toBe(1)
      expect(result.stderr).toContain("proxyScheme must be http, https, or socks5")
      expect(requests).toEqual([])
    })
  })
})

describe("proxy CLI (per-session /api/sessions/{session}/proxy)", () => {
  test("sessions proxy --help lists the five session operations", async () => {
    const result = await runCli(["sessions", "proxy", "--help"])
    expect(result.exitCode).toBe(0)
    for (const route of ["info", "probe-connect", "probe-exit-ip", "probe-http", "probe-websocket"]) {
      expect(result.stdout).toContain(route)
    }
  })

  test("sessions proxy info uses the --session path and sends no proxy body", async () => {
    await withMockApi(
      { response: { source: "session", url: "http://proxy.example.com:8080", username: null } },
      async (baseUrl, requests) => {
        const result = await runCli(["sessions", "proxy", "info", "--baseUrl", baseUrl, "--session", "default"])
        expect(result.exitCode).toBe(0)
        expect(requests).toEqual([
          { method: "POST", path: "/api/sessions/default/proxy/info", apiKey: null, body: undefined },
        ])
      },
    )
  })

  test("sessions proxy probe-http sends url, method, and timeout without a proxy body", async () => {
    await withMockApi({ response: probeFailure }, async (baseUrl, requests) => {
      const result = await runCli([
        "sessions",
        "proxy",
        "probe-http",
        "--baseUrl",
        baseUrl,
        "--session",
        "default",
        "--url",
        "https://example.com",
        "--method",
        "GET",
        "--probeTimeout",
        "9000",
      ])
      expect(result.exitCode).toBe(0)
      expect(JSON.parse(result.stdout).ok).toBe(false)
      expect(requests).toEqual([
        {
          method: "POST",
          path: "/api/sessions/default/proxy/probe/http",
          apiKey: null,
          body: { timeout: 9000, url: "https://example.com", method: "GET" },
        },
      ])
    })
  })

  test("sessions proxy probe-websocket forwards duration and pingInterval", async () => {
    await withMockApi(
      { response: { ok: true, error: null, url: "wss://example.com/ws", duration: 2000, sent: 1, received: 1 } },
      async (baseUrl, requests) => {
        const result = await runCli([
          "sessions",
          "proxy",
          "probe-websocket",
          "--baseUrl",
          baseUrl,
          "--session",
          "default",
          "--duration",
          "2000",
          "--pingInterval",
          "500",
        ])
        expect(result.exitCode).toBe(0)
        expect(requests[0]).toEqual({
          method: "POST",
          path: "/api/sessions/default/proxy/probe/websocket",
          apiKey: null,
          body: { duration: 2000, pingInterval: 500 },
        })
      },
    )
  })
})
