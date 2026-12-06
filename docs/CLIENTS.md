# Connecting your tools

Veil exposes OpenAI-compatible and Anthropic-compatible endpoints on `http://127.0.0.1:8080`. Each supported tool is pointed at that address. Veil always creates a backup before editing a config file, and **Disconnect** restores it.

| Tool | ID | What Veil changes |
| :--- | :--- | :--- |
| [OpenAI Codex](#openai-codex) | `codex` | `openai_base_url` in `~/.codex/config.toml` |
| [Cursor](#cursor) | `cursor` | `openai.baseURL` and the custom OpenAI base URL in Cursor's user `settings.json` |
| [Claude Code](#claude-code) | `claude_code` | `anthropicBaseUrl` in `~/.claude.json` |
| [Continue](#continue) | `continue` | `apiBase` for each model in `~/.continue/config.json` |
| [Aider](#aider) | `aider` | `openai-api-base` in `~/.aider.conf.yml` |
| [OpenCode](#opencode) | `opencode` | Provider base URL in OpenCode's config file |
| [Antigravity](#antigravity) | `antigravity` | Registers the Veil privacy MCP server and rule |
| [Scripts and SDKs](#scripts-and-sdks) | `system_env` | User-level `OPENAI_BASE_URL` and `OPENAI_API_BASE` |
| [Browser chat apps](#browser-chat-apps) | n/a | Veil Shield extension, optional system proxy |

After connecting any tool, **restart it**. Most tools read their configuration only at start-up.

## OpenAI Codex

Supported since 0.2.1, for the Codex CLI and the Codex IDE extension.

```powershell
veil connect codex
```

Veil adds one line near the top of `config.toml` in `%CODEX_HOME%` if set, otherwise `~/.codex`:

```toml
# Added by Veil: route Codex through the local privacy gateway
openai_base_url = "http://127.0.0.1:8080/v1"
```

**Sign-in modes.** Veil reads `auth.json` to pick the right route:

| Codex signed in with | Veil endpoint | Forwarded to |
| :--- | :--- | :--- |
| An OpenAI API key | `http://127.0.0.1:8080/v1` | `https://api.openai.com/v1` |
| A ChatGPT account | `http://127.0.0.1:8080/backend-api/codex` | `https://chatgpt.com/backend-api/codex` |

Veil sends each credential only to the service that issued it. An `sk-` key never goes to chatgpt.com, and a ChatGPT session token never goes to api.openai.com. If you switch sign-in mode, run `veil connect codex` again.

**What is inspected.** Instructions, user messages, function-call arguments, and function and custom tool outputs. Tool outputs matter most, because that is where file contents and shell output travel. Encrypted reasoning items are passed through unchanged.

**Streaming.** Codex streams Responses API events. Veil restores placeholders inside text deltas, function-call argument deltas and completed items, including placeholders split across events.

**Compressed bodies.** Requests compressed with gzip, Brotli or zstd are decoded and inspected. If a body uses an encoding Veil cannot decode, the request is refused with HTTP 415 instead of being forwarded uninspected.

**Notes**

- Codex ignores the `OPENAI_BASE_URL` environment variable, so the `system_env` option does not cover it. Use `veil connect codex`.
- Project-level `.codex/config.toml` files cannot set `openai_base_url`. Only the user config can.
- If your config already had its own `openai_base_url`, Veil backs it up and restores it on disconnect.

## Cursor

Veil updates Cursor's user `settings.json` (`%APPDATA%\Cursor\User\settings.json` on Windows) so requests that use your own OpenAI key go through `http://127.0.0.1:8080/v1`. Requests that Cursor sends through its own backend with Cursor-hosted models do not use this setting, so they are not covered by this connection.

## Claude Code

Veil sets `anthropicBaseUrl` in `~/.claude.json` (or `~/.claude/config.json` if that is the one in use). Claude Code's Messages API traffic, including streamed tool use, is inspected and restored.

## Continue

Veil sets `apiBase` to `http://127.0.0.1:8080/v1` for the models in `~/.continue/config.json`.

## Aider

Veil sets `openai-api-base` in `~/.aider.conf.yml`.

## OpenCode

Veil updates the OpenAI-compatible base URL in the first OpenCode config it finds: `~/.config/opencode/opencode.jsonc`, `~/.config/opencode/opencode.json`, `%APPDATA%\OpenCode\User\settings.json` or `~/.opencode/config.json`.

## Antigravity

Veil registers a local MCP server (`veil-privacy-guard`) in `~/.gemini/config/mcp_config.json` and adds a privacy rule, so the agent can check content before sending it. MCP-based protection depends on the agent calling the tool. For enforced inspection of browser and desktop traffic, use the system proxy.

## Scripts and SDKs

`veil connect system_env` sets the user environment variables `OPENAI_BASE_URL` and `OPENAI_API_BASE` to `http://127.0.0.1:8080/v1`. New terminals, Python and Node SDKs, LangChain and similar tools pick this up. Open a new terminal after connecting.

To point an SDK manually:

```python
from openai import OpenAI
client = OpenAI(base_url="http://127.0.0.1:8080/v1")
```

```python
from anthropic import Anthropic
client = Anthropic(base_url="http://127.0.0.1:8080")
```

## Browser chat apps

ChatGPT, Claude, Gemini, Copilot, DeepSeek and Perplexity in Chrome or Edge are covered by the Veil Shield browser extension. Install it from **Connections → Browser extension**. For desktop chat apps, the optional transparent system proxy can inspect traffic to AI provider domains. It requires the name-constrained Veil root certificate. See the [threat model](THREAT_MODEL.md#interception-certificate).

Apps that pin certificates or use their own network stack are not inspected by the proxy.
