import type { CommandContext } from "@stricli/core"
import type { PromiseResult } from "#result"
import type { WahaClientConfig } from "../client/wahaClientConfigSchema.js"
import type { CliConfigFlags } from "./cliConfigFlags.js"
import { cliConfigLoad } from "./cliConfigLoad.js"
import { cliFail } from "./cliFail.js"
import { cliWriteJson } from "./cliWriteJson.js"

export async function cliRunApi<T>(
  ctx: CommandContext,
  flags: CliConfigFlags,
  fn: (config: WahaClientConfig) => PromiseResult<T>,
  mapData?: (data: T) => unknown,
) {
  const configResult = cliConfigLoad(flags)
  if (!configResult.success) cliFail(configResult)
  const result = await fn(configResult.data)
  if (!result.success) cliFail(result)
  const data = mapData ? mapData(result.data) : result.data
  cliWriteJson(ctx, data)
}
