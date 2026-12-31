export function cliJsonFlagParam(brief: string, optional = true) {
  if (optional) {
    return {
      kind: "parsed" as const,
      parse: String,
      optional: true as const,
      brief,
    }
  }

  return {
    kind: "parsed" as const,
    parse: String,
    brief,
  }
}
