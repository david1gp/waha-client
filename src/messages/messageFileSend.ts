import * as a from "valibot"
import { createResultError, type PromiseResult } from "#result"
import { chatIdSchema } from "../chats/chatIdSchema.js"
import { bodyOmitUndefined } from "../client/bodyOmitUndefined.js"
import { configSchema } from "../client/configSchema.js"
import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import { wahaPathApi } from "../client/wahaPathApi.js"
import { wahaRequest } from "../client/wahaRequest.js"
import type { WahaFile } from "../media/wahaFile.js"
import { wahaFileSchema } from "../media/wahaFileSchema.js"
import { sessionOptionalSchema } from "../sessions/sessionOptionalSchema.js"
import type { MessageFileSendOptions } from "./messageFileSendOptions.js"
import type { WAMessage } from "./waMessage.js"

const messageFileSendOptionsSchema = a.object({
  config: configSchema,
  session: sessionOptionalSchema,
  chatId: chatIdSchema,
  file: wahaFileSchema,
  caption: a.optional(a.string()),
  mentions: a.optional(a.array(a.string())),
  reply_to: a.optional(a.string()),
})

export async function messageFileSend(options: MessageFileSendOptions): PromiseResult<WAMessage> {
  const op = "messageFileSend"
  const parsed = a.safeParse(messageFileSendOptionsSchema, options)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))

  const { config, session, chatId, file, caption, mentions, reply_to } = parsed.output

  return wahaRequest<WAMessage>({
    config,
    method: "POST",
    path: wahaPathApi("/sendFile"),
    injectSession: true,
    body: bodyOmitUndefined({ session, chatId, file, caption, mentions, reply_to }),
  })
}
