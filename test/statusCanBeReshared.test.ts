import { afterEach, describe, expect, mock, test } from "bun:test"
import { statusImageSend } from "../src/status/statusImageSend.js"
import { statusTextSend } from "../src/status/statusTextSend.js"
import { statusVideoSend } from "../src/status/statusVideoSend.js"
import { statusVoiceSend } from "../src/status/statusVoiceSend.js"
import { wahaClientConfig } from "../src/client/wahaClientConfig.js"

const remoteFile = (mimetype: string) => ({ mimetype, url: "https://example.com/media.bin" })

describe("statusCanBeReshared", () => {
  const originalFetch = globalThis.fetch

  afterEach(() => {
    globalThis.fetch = originalFetch
  })

  const mockFetchCapturingBody = () => {
    let sentBody: Record<string, unknown> | undefined
    globalThis.fetch = mock(async (_url, init) => {
      sentBody = JSON.parse(init?.body as string)
      return new Response("{}", { status: 200 })
    }) as unknown as typeof fetch
    return () => sentBody
  }

  const configR = wahaClientConfig({ baseUrl: "http://localhost:3000", session: "default" })
  if (!configR.success) throw new Error("test config invalid")
  const config = configR.data

  const sendersByEndpoint = [
    {
      endpoint: "/status/text",
      send: (canBeReshared?: boolean) => statusTextSend({ config, text: "hello", canBeReshared }),
    },
    {
      endpoint: "/status/image",
      send: (canBeReshared?: boolean) => statusImageSend({ config, file: remoteFile("image/jpeg"), canBeReshared }),
    },
    {
      endpoint: "/status/voice",
      send: (canBeReshared?: boolean) => statusVoiceSend({ config, file: remoteFile("audio/ogg"), canBeReshared }),
    },
    {
      endpoint: "/status/video",
      send: (canBeReshared?: boolean) => statusVideoSend({ config, file: remoteFile("video/mp4"), canBeReshared }),
    },
  ]

  for (const { endpoint, send } of sendersByEndpoint) {
    test(`${endpoint} sends canBeReshared false when set to false`, async () => {
      const getBody = mockFetchCapturingBody()
      const r = await send(false)
      expect(r.success).toBe(true)
      expect(getBody()?.canBeReshared).toBe(false)
    })

    test(`${endpoint} sends canBeReshared true when set to true`, async () => {
      const getBody = mockFetchCapturingBody()
      const r = await send(true)
      expect(r.success).toBe(true)
      expect(getBody()?.canBeReshared).toBe(true)
    })

    test(`${endpoint} omits canBeReshared when not given so WAHA default applies`, async () => {
      const getBody = mockFetchCapturingBody()
      const r = await send(undefined)
      expect(r.success).toBe(true)
      expect(getBody()).not.toHaveProperty("canBeReshared")
    })
  }
})
