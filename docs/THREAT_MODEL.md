# Veil Threat Model

This document states what Veil defends against, how, and where the protection ends.

## Assets

1. Secrets and personal data typed or pasted into AI tools.
2. The placeholder → value map kept while a conversation is active.
3. The interception root certificate and its private key.
4. The audit ledger (evidence of what was blocked or redacted).
5. Managed policy set by an administrator.

## Adversaries

| ID | Adversary | In scope? |
| :--- | :--- | :--- |
| A1 | AI provider or anything on the network path receiving prompts | Yes. Primary adversary |
| A2 | A malicious web page in the user's browser | Yes |
| A3 | A standard user trying to loosen an organization's policy | Yes |
| A4 | Someone who copies files from the machine (backup, stolen disk) | Partly |
| A5 | Malware running as the user, or an administrator | No. Out of scope |

## Controls

### A1: Provider and network

- Coding agents: request bodies, including Codex Responses API tool outputs and compressed (gzip, Brotli, zstd) bodies, are inspected. Undecodable bodies are refused (HTTP 415).
- For Codex, credentials are forwarded only to the service that issued them: OpenAI API keys to api.openai.com, ChatGPT session tokens to chatgpt.com.

- Detection runs locally. Credentials are blocked under STRICT and BALANCED. PII and dictionary terms are replaced with placeholders.
- Fail-closed: errors and timeouts in the inspection pipeline stop the request.
- Placeholder values live in process memory only (AES-256-GCM, per-session key, TTL eviction).
- **Residual risk:** false negatives. Formats Veil does not recognise, secrets split across messages, or data that only looks sensitive in context can pass. The release benchmark is a regression gate, not proof of completeness.

### A2: Malicious web page

- The API binds to loopback only.
- The Host header must be a loopback name, which defeats DNS rebinding.
- Requests that change state, and websockets, are rejected when they come from a foreign or `null` Origin. Only the cockpit itself and browser-extension origins are accepted.
- Responses set `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` and a restrictive referrer policy.

### A3: Standard user versus managed policy

- Policy is read from `HKLM\Software\Policies\Veil` or `%ProgramData%\Veil\policy.json`. Standard users cannot write to either.
- The API refuses policy changes, pausing and disabling the proxy or certificate when the policy locks them (HTTP 403).
- **Residual risk:** a user can still stop the Veil process or uninstall it unless the device-management tooling prevents that. Use your MDM to enforce the service, and SIEM heartbeats to detect gaps.

### A4: Copied files

- The CA private key and the ledger HMAC key are encrypted with Windows DPAPI (bound to the user account). Elsewhere they are `0600`.
- The allowlist stores salted HMACs, never values.
- Prompts and detected values are never written to disk. Logs pass through a scrubber.

### Interception certificate

- Device-unique ECDSA P-256 root, about 27 months, rotated automatically before expiry or when the intercepted domain list changes.
- **Critical Name Constraints** permit only the AI-provider domains Veil intercepts and exclude all IP addresses. Even with the private key, an attacker cannot mint a certificate that Windows, Chrome or Firefox accept for other sites. An automated test in every release build checks these constraints.
- Leaf certificates are valid for 30 days.
- `veil proxy ca-info` shows the fingerprint and constraints. `veil proxy rotate-ca` replaces the root. `veil proxy uninstall-ca` removes it.

### Audit ledger

- Each receipt is chained to the previous one with HMAC-SHA256 using a random per-install key. A signed head anchor records the count and the latest hash, so deleting the newest records is detected.
- Receipts contain metadata only: provider, model, policy, action, counts and entity types.
- "Clear activity" moves the dashboard baseline. It never deletes receipts.
- **Residual risk:** an attacker at A5 level can read the key and rebuild the chain. For evidence that survives a compromised endpoint, forward receipts to a SIEM. Each event carries the record hash, which anchors the chain off the machine.

### Licensing

- Licenses are Ed25519-signed by the license server and verified offline against public keys compiled into the app. A license can be bound to a device fingerprint, and the app detects clock rollback.
- **Residual risk:** any client-side check can be removed by patching the binary. Licensing protects revenue from honest users. It is not a security control.

## Out of scope (A5)

Malware or an administrator on the endpoint can read keystrokes, process memory and keys, and can disable Veil. Endpoint protection, least privilege and device management address that layer.
