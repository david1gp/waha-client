import { afterEach, describe, expect, mock, test } from "bun:test"
import { messageSeenSend } from "../src/messages/messageSeenSend.js"
import { wahaClientConfig } from "../src/client/wahaClientConfig.js"

describe("messageSeenSendType", () => {
  const originalFetch = globalThis.fetch

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  const configR = wahaClientConfig({ baseUrl: "http://localhost:3000", session: "default" })
  if (!configR.success) throw new Error("test config invalid")
  const config = configR.data

  test("messageSeenSend sends type played with messageIds", async () => {
    let sentBody: Record<string, unknown> | undefined
    globalThis.fetch = mock(async (_url, init) => {
      sentBody = JSON.parse(init?.body as string)
      return new Response("{}", { status: 200 })
    }) as unknown as typeof fetch

    const r = await messageSeenSend({
      config,
      chatId: "123@c.us",
      messageIds: ["false_123@c.us_AAA"],
      type: "played",
    })
    expect(r.success).toBe(true)
    expect(sentBody).toEqual({
      session: "default",
      chatId: "123@c.us",
      messageIds: ["false_123@c.us_AAA"],
      type: "played",
    })
  })

  test("messageSeenSend omits type when not given so WAHA defaults to read", async () => {
    let sentBody: Record<string, unknown> | undefined
    globalThis.fetch = mock(async (_url, init) => {
      sentBody = JSON.parse(init?.body as string)
      return new Response("{}", { status: 200 })
    }) as unknown as typeof fetch

    const r = await messageSeenSend({ config, chatId: "123@c.us" })
    expect(r.success).toBe(true)
    expect(sentBody).not.toHaveProperty("type")
  })

  test("messageSeenSend rejects an unknown receipt type without calling WAHA", async () => {
    const fetchMock = mock(async () => new Response("{}", { status: 200 }))
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const r = await messageSeenSend({
      config,
      chatId: "123@c.us",
      type: "delivered" as unknown as "read",
    })
    expect(r.success).toBe(false)
    expect(fetchMock.mock.calls.length).toBe(0)
  })
})
