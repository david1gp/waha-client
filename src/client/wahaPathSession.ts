export function wahaPathSession(session: string, rest: string): string {
  return `/api/${encodeURIComponent(session)}${rest}`
}
