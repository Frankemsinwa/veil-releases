# Changelog

All notable changes to Veil. Versions follow [Semantic Versioning](https://semver.org).

## 0.3.1 - 2026-12-06

### Changed
- New pricing: Pro $12 a month or $120 a year (₦18,000 / ₦180,000). Enterprise $18 per seat a month or $180 per seat a year (₦27,000 / ₦270,000), with no minimum seats.

## 0.3.0 (December 2026)

### Added
- **Veil Console**, a self-hosted dashboard for every computer running Veil. See which computers are protected, push one locked policy to everyone or per group, get alerts, review activity across the company and export evidence for auditors. Runs on your own server with Docker (`ghcr.io/frankemsinwa/veil-console`) and never contacts Veil. See [Veil Console](docs/CONSOLE.md).
- **Fleet-wide tamper evidence.** The console checks that every audit record links to the one before it. Deleted or edited records on any computer raise a high-priority alert.
- **Offline-safe check-ins.** Computers read records from their local audit ledger, so nothing is lost while the console is unreachable. The last policy keeps applying offline.
- **Alerts** for computers that stop checking in, paused protection, policies that did not apply and failed integrity checks.
- **Evidence pack**: one JSON download with computers, policies, alerts, access and every admin change, mapped in [SOC 2 readiness](docs/SOC2_READINESS.md).
- Admin and viewer roles, a full admin log and configurable retention.
- **Clear next steps when a key is blocked.** The error now says nothing was sent and links to the page where that service's keys are rotated (OpenAI, Anthropic, AWS, GitHub, Stripe, Paystack and 25 more).
- `console` block in the managed policy (`url`, `enrollment_token`) and `POST /api/fleet/sync` for an immediate check-in.

### Fixed
- The managed policy from the registry or `policy.json` was not applied when Veil started. It now applies before any request is handled.

## 0.2.1 (December 2026)

### Added
- **OpenAI Codex support** for the Codex CLI and IDE extension through a native Responses API gateway. One-click connect writes `openai_base_url` to `~/.codex/config.toml` and disconnect restores the original.
- Both Codex sign-in modes. API-key sessions route to `api.openai.com`, ChatGPT sign-in sessions route to `chatgpt.com/backend-api/codex`. Credentials only go to the service that issued them.
- Inspection of Responses API instructions, input messages, function-call arguments and tool outputs. Streaming restore for Responses API events, including placeholders split across events.
- Decoding of gzip, Brotli and zstd request bodies before inspection. Unknown encodings are refused with HTTP 415 (fail-closed).
- Session tracking for Codex conversations so placeholders stay consistent across turns.
- Installer option to add the `veil` command to PATH.

### Fixed
- Placeholders for entity types whose names contain digits (`[IPV4_001]`, `[IPV6_001]`) were not restored in replies.

## 0.2.0 (December 2026)

### Added
- 48 validated detectors with checksums and context rules, including Paystack, Flutterwave, Supabase, Nigerian NIN and BVN, and Verve cards. Release builds are gated on a precision and recall benchmark.
- Ed25519-signed licenses verified offline, with Paystack checkout through the Veil license server and a 30-day Pro trial.
- Managed policy for IT teams (`HKLM\Software\Policies\Veil` or `%ProgramData%\Veil\policy.json`).
- SIEM export: Splunk HEC, syslog, webhook and JSONL (`veil.audit.v1`).
- Allow-list for harmless values, stored as salted HMACs.
- Name-constrained, device-unique interception certificate with DPAPI-protected key and rotation.

### Security
- Local API hardening: Host-header allow-list against DNS rebinding, cross-origin write protection, `X-Frame-Options: DENY`.
- Audit ledger v2 with a per-install key and a signed head anchor that detects deletion and truncation.
- SHA-256 checksums and a CycloneDX SBOM attached to every release.

## 0.1.0 (December 2026)

- First release: local gateway for OpenAI and Anthropic compatible tools, streaming restore, desktop app, Veil Shield browser extension, `VeilSetup.exe`, `Veil.msi` and `Veil.exe`.
