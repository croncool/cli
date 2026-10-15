# croncool

Command-line access to your cron jobs on
[app.cron.cool](https://app.cron.cool): projects, scheduled jobs, their
schedules and HTTP targets, and each job's last execution status — plus
running a job immediately or deleting it.

## Install

```bash
npm install -g croncool   # global install
npx croncool --help       # or run without installing
```

Requires Node.js 18 or newer.

## Quick start

```bash
croncool login            # browser, another device, or API key (asks which)
croncool projects list    # your projects with their ids
croncool jobs list --projectId PROJECT_ID
```

```
Found 2 job(s):
1. warm-cache [rate(5 minutes)] (64a1f2c9e4b0a1b2c3d4e5f6)
2. nightly-report [cron(0 3 * * ? *)] (64a1f2c9e4b0a1b2c3d4e5f7)
```

## Signing up

No account yet? Create one from the terminal — the generated password prints
exactly once, and the session is stored so every other command works
immediately:

```bash
croncool signup --email ops@example.com --json
```

## Authentication

Three ways in, all stored in `~/.croncool/`:

- **Browser** — `croncool login --browser` starts a temporary localhost
  server, opens app.cron.cool to authorize, and receives the session tokens
  on the redirect back. If the browser does not open, the login URL is
  printed so you can visit it by hand. The same screen shows a one-time code
  too, so the login can also be approved from another device. Tokens are
  refreshed automatically when they expire.
- **Another device** — `croncool login --device` is for a terminal whose
  browser you cannot use: a remote desktop without copy and paste, an SSH
  session, a server. It prints a link, a QR code and a one-time code such as
  `WDJB-MJHT`. Scan the QR code with your phone, or open app.cron.cool/cli on
  any device where you are signed in to Croncool and type the code; check
  that the code matches the terminal and approve. The terminal logs itself in
  within a couple of seconds. Nothing is typed or pasted on the remote
  machine. The code works once and expires after ten minutes, and the session
  only ever travels encrypted to the terminal that asked for it.
- **API key** — `croncool login --with-key` prompts (masked) for an API key
  secret from a project's API-keys page on app.cron.cool, verifies it with
  one authenticated call, and stores it. The secret is never accepted as a
  command argument — argv leaks into shell history and `ps` listings.

Headless environments (CI, agents) skip `login` entirely and export
`CRONCOOL_API_KEY=<key secret>` instead — the key is read from the
environment at request time. When several credentials exist the stored
browser session wins, then the stored key, then the environment variable.

Plain `croncool login` on an interactive terminal asks which method to use.
Without a terminal and without credentials, commands fail immediately with
exit code 1 and instructions on stderr — nothing blocks waiting for a
browser (`croncool login --device` still works there). `croncool logout` clears the stored session and any stored key
secret (an exported `CRONCOOL_API_KEY` stays in effect and the CLI says so).

New API keys default to read-only scopes: `jobs execute` and `jobs delete`
need the key widened on the project's API-keys page.

## JSON output and exit codes

Every data subcommand accepts `--json`: real, parseable JSON on stdout with
no color — pipe it to `jq` or `JSON.parse`. Mutations print a small result
object such as `{ "ok": true, "id": "…", "executed": true }`. Errors always
go to stderr with exit code 1; under `--json` the error is a single JSON
line: `{"error":{"message":"…","status":404}}`.

```bash
croncool jobs list --json | jq '.[].expression'
croncool schema                # the whole command tree as JSON
croncool schema jobs list      # one subtree: options, arguments, subcommands
```

## Commands

### Session

```bash
croncool signup --email ops@example.com   # create an account and log in
croncool login               # interactive choice: browser, another device or API key
croncool login --browser     # browser flow; tokens land in ~/.croncool/
croncool login --device      # approve the login from a phone or another computer
croncool login --with-key    # masked prompt for an API key secret
croncool logout              # clear the stored session and stored key
```

### Projects

```bash
croncool projects list                    # list projects with name and id
croncool projects get [projectIdOrName]   # one project (or all) as an object dump
croncool projects read <projectIdOrName>  # formatted view: organizationId, countryCode, timestamps
croncool projects create <name> --logo <url> --color-primary '#386FA4' --color-secondary '#FFD60A'
croncool projects update <projectIdOrName> --color-primary '#386FA4' --color-secondary '#FFD60A'
```

`create` and `update` also accept `--workflow-service-url` and
`--iframe-url-job`. `update` reads and merges the complete project before it
writes, preserving every field that was not named on the command line.

### Jobs

```bash
croncool jobs list                        # 10 most recent jobs (-n/--limit, --projectId)
croncool jobs get <jobId>                 # one job as an object dump
croncool jobs get --projectId <id> -n 20  # no jobId: dump an array of jobs
croncool jobs read <jobId>                # formatted view: schedule, url, method, enabled,
                                          #   last execution, timestamps
croncool jobs execute <jobId>             # fire the job's configured request immediately
croncool jobs delete <jobId>              # delete the job (no confirmation prompt)
```

`--projectId` can be omitted when a `croncool.json` supplies it — see
Configuration below. All of these take `--json`; without it `get` prints
Node's inspect format — readable, but not strict JSON.

`execute` sends the HTTP request configured on the job right away; the
downstream target runs for real, so double-check the job id first with
`croncool jobs read`. `delete` removes the job immediately and cannot be
undone.

### Introspection

```bash
croncool schema                # print the command tree as JSON
croncool schema <command...>   # print one command's subtree
```

### Skills

```bash
croncool skills list           # names and descriptions of the bundled agent guides
croncool skills get croncool   # print a bundled SKILL.md to stdout
```

## Configuration

A `croncool.json` in the working directory (or any directory below it)
supplies the default `--projectId` for `jobs list` and `jobs get`:

```json
{ "projectId": "64a1f2c9e4b0a1b2c3d4e5f6" }
```

Explicit CLI options take priority over the file.

`CRONCOOL_API_URL` overrides the API endpoint (default
`https://api.cron.cool`) — only needed against a non-production deployment.

## Usage with AI agents

Install the Croncool agent skills — `croncool` (this CLI) and
`scheduler-operations` (the MCP-based scheduled-operations workflow) — for
Claude Code, Cursor, Codex, and any other agent that supports the Skills
standard:

```bash
npx skills add croncool/skills
```

The same guides ship inside the npm package, version-matched to the installed
CLI:

```bash
croncool skills list           # what is bundled
croncool skills get croncool   # the CLI guide matching this version
```

Or paste this into your `AGENTS.md` / `CLAUDE.md`:

```markdown
## Cron jobs

Use the `croncool` CLI for Croncool data: projects, scheduled jobs, their
schedules and last execution status. Run
`npx croncool skills get croncool` for the full guide, and
`croncool schema` for the command tree as JSON. Add `--json` to any data
command for parseable output. Auth: `croncool login` once, or export
`CRONCOOL_API_KEY` in headless environments.
```

Prefer a connector? The Croncool MCP server at `https://mcp.cron.cool/mcp`
exposes the same data as tools for Claude, ChatGPT, and any MCP-capable host
— see [cron.cool/developers](https://www.cron.cool/developers/).

## License

[Apache-2.0](LICENSE)
