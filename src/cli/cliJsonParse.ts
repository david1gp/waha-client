import { createResult, createResultError, type Result } from "#result"

export function cliJsonParse(value: string | undefined, op: string, flagName = "json"): Result<unknown | undefined> {
  if (value === undefined) return createResult(undefined)

  try {
    return createResult(JSON.parse(value) as unknown)
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    return createResultError(op, `Invalid JSON for --${flagName}`, detail)
  }
}
