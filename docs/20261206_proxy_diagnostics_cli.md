# Proxy diagnostics CLI

## Goal

Expose the ten proxy diagnostics operations (five global, five per-session) through the existing Stricli CLI. Builds on the DTO and library work in `f731bf7` and the status/message DTO commits `cd3d993` and `cafe459`.

## Commands

Global routes are sessionless (`--baseUrl`, `--apiKey` only). The proxy config travels in the request body.

| Command                          | Library operation            | Body fields                                           |
| -------------------------------- | ---------------------------- | ----------------------------------------------------- |
| `proxy info`                     | `proxyInfo`                  | `proxy`                                               |
| `proxy probe-connect`            | `proxyProbeConnect`          | `proxy`, `timeout`                                    |
| `proxy probe-exit-ip`            | `proxyProbeExitIp`           | `proxy`, `timeout`, `url`                             |
| `proxy probe-http`               | `proxyProbeHttp`             | `proxy`, `timeout`, `url`, `method`                   |
| `proxy probe-websocket`          | `proxyProbeWebsocket`        | `proxy`, `timeout`, `url`, `duration`, `pingInterval` |
| `sessions proxy info`            | `sessionProxyInfo`           | none (session path)                                   |
| `sessions proxy probe-connect`   | `sessionProxyProbeConnect`   | `timeout`                                             |
| `sessions proxy probe-exit-ip`   | `sessionProxyProbeExitIp`    | `timeout`, `url`                                      |
| `sessions proxy probe-http`      | `sessionProxyProbeHttp`      | `timeout`, `url`, `method`                            |
| `sessions proxy probe-websocket` | `sessionProxyProbeWebsocket` | `timeout`, `url`, `duration`, `pingInterval`          |

Session routes use the session's own proxy config, so they take no proxy flags.

## Flags

- Proxy config (global routes): `--proxyServer <host:port>` (required), `--proxyScheme http|https|socks5`, `--proxyUsername`, `--proxyPasswordEnv <ENV_NAME>`.
- Probe wait: `--probeTimeout <ms>` maps to the body `timeout` (server range 1000-60000, WAHA default 10000).
- HTTP request timeout: `--timeoutMs <ms>` overrides `WAHA_TIMEOUT_MS` for that call only. Without either, each probe gets a derived budget (see Decisions). Mirrors `events observe --timeoutMs`.
- Websocket: `--duration <ms>` (1000-600000), `--pingInterval <ms>` (0-600000).
- HTTP probe: `--method GET|HEAD` (WAHA default HEAD).

## Decisions

- **Credentials.** The password is never a flag value. `--proxyPasswordEnv` names an environment variable, which keeps the secret out of argv, `ps`, and shell history. A missing or empty variable fails before any request, and the error names the variable but never prints its value.
- **Timeouts.** Two separate knobs: `--probeTimeout` is the server-side probe wait; `--timeoutMs` is the client HTTP timeout. When no client timeout is set (`--timeoutMs` and `WAHA_TIMEOUT_MS` both absent), the probe budget is `max(30000, probeTimeout + duration + 5000)` for websocket and `max(30000, probeTimeout + 5000)` otherwise, using server defaults (`probeTimeout` 10000, `duration` 40000) when omitted. An explicit client timeout wins as given, so the CLI never forces the old 30 s override on probes.
- **No probe retries.** Probe POSTs are sent once, even when `WAHA_RETRIES` is set, so a long probe is not re-run and a 5xx answer is reported as is.
- **`ok: false` results.** WAHA returns HTTP 200 with `ok: false` and `error: { code, message }` for probe failures. The CLI prints that body and exits 0, so scripts must check `ok`. Exit 1 is reserved for local validation errors and transport failures.
- **Validation.** Scheme is checked locally against `proxySchemeSchema`. Other fields are validated by the library operations, which return Result errors.
- **Coverage gate.** `test/cliOperationCoverage.test.ts` is unchanged. It now passes because each proxy operation has an explicit CLI call site.

## Result shapes

- `proxy info` / `sessions proxy info`: `{ source, url, username }`. `url` carries no credentials.
- `probe-connect`: `{ ok, error, latency, address, port }`.
- `probe-exit-ip`: `{ ok, error, ip, url }`.
- `probe-http`: `{ ok, error, url, method, status, latency, body }`. `body` is up to 16 KB and empty for HEAD.
- `probe-websocket`: `{ ok, error, url, duration, sent, received }`.

## Verification

- `bun test test/proxyCli.test.ts test/cliOperationCoverage.test.ts test/cliTask2Parity.test.ts test/cliDomainEnumValidation.test.ts test/statusCanBeReshared.test.ts test/messageSeenSendType.test.ts`: 36 pass.
- `bunx tsc --noEmit -p tsconfig.json`: exit 0.
- `bunx biome format` on the touched files: clean.
- The full suite and e2e are deferred to the integrated final review.

## Not changed

- Release metadata (`package.json` version, `changelogs/`) and the pin.
- No pin or compatibility table was added. The coverage baseline is recorded in the README WAHA section: fork `2026.11.1` at `4838736a`. The `2026.10.1` in image labels is the upstream base tag.
