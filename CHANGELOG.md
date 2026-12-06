# Changelog

All notable changes to Veil. Versions follow [Semantic Versioning](https://semver.org).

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
