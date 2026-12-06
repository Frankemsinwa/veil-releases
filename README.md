<div align="center">

<img src="assets/veil-mark.png" alt="Veil" width="88" height="88" />

# Veil

### Use any AI. Keep every secret on your machine.

A local privacy gateway for AI coding agents and chat apps. Veil blocks passwords and API keys, swaps personal data for placeholders, and puts the real values back in the reply, all on your own computer. For companies, the self-hosted Veil Console manages every computer from one dashboard.

[![Latest release](https://img.shields.io/github/v/release/Frankemsinwa/veil-releases?style=flat-square&color=2fd384&label=release)](https://github.com/Frankemsinwa/veil-releases/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Frankemsinwa/veil-releases/total?style=flat-square&color=2fd384)](https://github.com/Frankemsinwa/veil-releases/releases)
![Windows 10 and 11](https://img.shields.io/badge/Windows-10%20%7C%2011-0b0d10?style=flat-square&logo=windows)
![Inspection](https://img.shields.io/badge/inspection-100%25%20local-0b0d10?style=flat-square)
![Self-hosted console](https://img.shields.io/badge/console-self--hosted-0b0d10?style=flat-square)
![Community plan](https://img.shields.io/badge/Community-free-0b0d10?style=flat-square)

**[Download for Windows](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/VeilSetup.exe)** &nbsp;·&nbsp;
[Website](https://frankemsinwa.github.io/veil-releases/) &nbsp;·&nbsp;
[All downloads](#download) &nbsp;·&nbsp;
[Veil Console](#new-in-030-veil-console) &nbsp;·&nbsp;
[Documentation](#documentation) &nbsp;·&nbsp;
[Trust](https://frankemsinwa.github.io/veil-releases/trust.html) &nbsp;·&nbsp;
[Security](SECURITY.md) &nbsp;·&nbsp;
[Changelog](CHANGELOG.md)

<br />

<img src="assets/hero.png" alt="Veil: use any AI, keep every secret on your machine" width="100%" />

</div>

---

## Why Veil

AI coding agents read your files, run your shell and send what they find to a model provider. One `.env` file in context is enough to leak a production key. Veil sits between your tools and the provider, on the same computer, and checks every request before it leaves.

<table>
<tr>
<td width="33%" valign="top">

#### Local by design
Detection runs on your machine. There is no Veil cloud in the request path, and prompt text is never sent to us.

</td>
<td width="33%" valign="top">

#### Answers still work
Placeholders like `[EMAIL_001]` go out, and the real values come back in the reply, even when the reply is streamed token by token.

</td>
<td width="33%" valign="top">

#### Built for agents
Native support for OpenAI Codex, Cursor, Claude Code, Continue, Aider, OpenCode and Antigravity, not just the browser chat box.

</td>
</tr>
</table>

```text
You type:       Why does ada@northwind.io get a 502 from 10.4.18.22 after checkout?
Provider sees:  Why does [EMAIL_001] get a 502 from [IPV4_001] after checkout?
You get back:   the reply, with ada@northwind.io and 10.4.18.22 restored

You type:       Deploy with STRIPE_KEY=sk_live_51Hx…9Qz
Veil:           Blocked. A live credential never leaves your machine (Strict and Balanced policies)
```

---

## Download

| File | Best for | Link |
| :--- | :--- | :--- |
| **VeilSetup.exe** | Most people. Start menu shortcut, optional start with Windows, optional `veil` command on PATH, and an uninstaller that restores your tool configs | [Download](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/VeilSetup.exe) |
| **Veil.msi** | IT teams using Intune, SCCM or Group Policy. `msiexec /i Veil.msi /qn /norestart` | [Download](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/Veil.msi) |
| **Veil.exe** | Portable single file, no installer | [Download](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/Veil.exe) |
| SHA256SUMS.txt | Checksums for every file in the release | [Download](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/SHA256SUMS.txt) |
| veil-sbom.cdx.json | CycloneDX software bill of materials | [Download](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/veil-sbom.cdx.json) |

Requires Windows 10 or 11 (64-bit) and about 80 MB of disk. macOS and Linux are on the roadmap.

> [!NOTE]
> Builds are not code-signed yet, so Windows SmartScreen may show a warning. Check the SHA-256 first ([how](docs/VERIFY_DOWNLOAD.md)), then choose More info, Run anyway.

---

## Quick start

1. **Install** `VeilSetup.exe` and open Veil from the Start menu.
2. **Connect** a tool. Open Connections and click Connect next to Codex, Cursor, Claude Code or anything else Veil found. Veil backs up the tool's config first.
3. **Restart** that tool once so it picks up the new address. That is it.

```powershell
veil connect codex      # route OpenAI Codex through Veil
veil scan "AKIA..."     # check text locally, nothing is sent
veil audit --verify     # prove no receipt was edited or removed
veil doctor             # check ports, certificate and detectors
```

Full walkthrough: [Getting started](docs/GETTING_STARTED.md).

---

## New in 0.3.0: Veil Console

<img src="assets/console-overview.webp" alt="Veil Console overview with protected computers, blocked secrets and alerts" width="100%" />

One dashboard for every computer running Veil. You host it, so nothing goes to us.

- **See everything at a glance.** Which computers are protected, paused or offline, what was blocked, and which AI services your company uses.
- **One policy for everyone.** Set it once, or per group like engineering or finance. It reaches every computer within a minute and staff cannot weaken it.
- **Catch tampering.** Every audit record is linked to the one before it. If records are deleted or edited on any computer, you get an alert.
- **Nothing lost offline.** Computers keep protecting with the last policy and catch up when they reconnect.
- **Ready for auditors.** Download one evidence file with computers, policies, alerts, access and every admin change.
- **Metadata only.** The console sees counts, data types and results. Prompt text and detected values never leave the computer.

```bash
docker run -d -p 127.0.0.1:8443:8443 -v veil-console:/data ghcr.io/frankemsinwa/veil-console:latest
```

Then add a `console` block to the Veil policy file on each computer. Full guide: [Veil Console](docs/CONSOLE.md).

Also new: when Veil blocks a key, the message now says nothing was sent and links straight to the page where you rotate that key (OpenAI, AWS, GitHub, Stripe, Paystack and 25 more).

---

## OpenAI Codex support

<img src="assets/app-connections.webp" alt="Veil Connections screen with OpenAI Codex" width="100%" />

Codex talks to OpenAI over the Responses API. Veil now speaks it natively.

- **One click.** Veil writes a single `openai_base_url` line to `~/.codex/config.toml` (or `%CODEX_HOME%`). Disconnect restores your original file.
- **Both sign-in modes.** API-key sessions are sent to `api.openai.com`. ChatGPT sign-in sessions are sent to `chatgpt.com/backend-api/codex`. A credential only ever goes to the service that issued it.
- **Where agents leak.** Instructions, user input, function-call arguments and tool outputs (the place file contents travel) are all inspected.
- **Streaming restore.** Placeholders split across Server-Sent Events are reassembled before they reach your terminal.
- **Fail-closed.** Compressed request bodies (gzip, Brotli, zstd) are decoded and inspected. Anything Veil cannot decode is refused, never forwarded blind.

Details: [Connecting your tools](docs/CLIENTS.md#openai-codex).

---

## How it works

```text
 Codex · Cursor · Claude Code · Continue · Aider · OpenCode · Antigravity · browser
        │  request
        ▼
 ┌──────────────────────────── Veil on 127.0.0.1 ─────────────────────────────┐
 │ 1 Inspect   prompts, system instructions, tool calls and tool outputs      │
 │ 2 Decide    policy per finding: block credentials, redact personal data    │
 │ 3 Replace   values become placeholders, held in RAM with AES-256-GCM       │
 │ 4 Restore   placeholders swapped back in the reply, including mid-stream   │
 │             + an HMAC-chained receipt (metadata only) for every decision   │
 └──────────────────────────────────┬─────────────────────────────────────────┘
                                    ▼  sanitised request
                 OpenAI · Anthropic · Google · OpenRouter · Ollama · …
```

If any step errors or times out, the request does not leave your machine.

---

## Detection coverage

48 validated types. Each one has a checksum, a format check or a context requirement, so UUIDs, git hashes, placeholders and documentation samples are ignored.

| Category | Covered |
| :--- | :--- |
| AI provider keys | OpenAI, Anthropic, OpenRouter, Groq, xAI, Hugging Face |
| Cloud | AWS access and secret keys, Google API and OAuth, Azure connection strings, DigitalOcean, Supabase, Databricks |
| Code and registries | GitHub classic and fine-grained tokens, GitLab, npm, PyPI |
| Payments | Paystack, Stripe secret and webhook keys, Flutterwave, Shopify |
| SaaS and messaging | Slack tokens and webhooks, Discord, Telegram, Twilio, SendGrid, Mailgun, Linear, Notion, Atlassian |
| Credentials and network | Private keys (PEM, OpenSSH, PGP), JWTs, database URIs with passwords, password assignments, IPv4, IPv6 |
| Personal data | Email, phone, IBAN, US SSN, Nigerian NIN and BVN, UK National Insurance number, passports, dates of birth, payment cards (Luhn and issuer checks, including Verve) |
| Your own data (Pro) | Custom dictionary for code names and client lists, plus on-device similarity matching against documents you mark confidential |

On the release benchmark (82 labelled documents including hard negatives) Veil scores precision 1.000 and recall 1.000 at about 0.05 ms per document. That corpus was written alongside the detectors, so it is a regression gate, not an independent result. See [Detection coverage](docs/DETECTION_COVERAGE.md).

---

## Security, with the limits written down

| Control | What it does | Limit |
| :--- | :--- | :--- |
| Loopback only | Binds to `127.0.0.1`, rejects foreign Host headers and cross-origin writes | Other programs on the same computer can still call it |
| Fail-closed pipeline | Errors, timeouts and undecodable bodies stop the request | Detection is pattern and similarity based, so misses are possible |
| RAM-only vault | Per-session AES-256-GCM keys, 30-minute expiry, never written to disk | Malware running as you can read process memory |
| Name-constrained certificate | The optional system proxy uses a device-unique root limited to AI provider domains by critical X.509 name constraints | It can still impersonate those AI domains if stolen. Rotate any time |
| Tamper-evident receipts | HMAC hash chain plus a signed head anchor. Edits, deletions and truncation are detected | Forward to a SIEM for evidence that lives off the device |
| Reproducible releases | Built on GitHub Actions from tagged source, gated by tests and the benchmark, shipped with SHA-256 checksums and an SBOM | Not Authenticode-signed yet |

Read the full [threat model](docs/THREAT_MODEL.md). Found a problem? [Report it privately](SECURITY.md).

---

## How Veil compares

| | Veil | Typical enterprise AI DLP |
| :--- | :--- | :--- |
| Where prompts are inspected | On your device | Vendor cloud or a central platform |
| Real values in the AI reply | Restored, including streams | Usually redacted or blocked only |
| Coding agents | Codex, Cursor, Claude Code, Continue, Aider, OpenCode, Antigravity | Often browser first, with some IDE hooks |
| Getting started | Download and run, free plan | Sales call, proof of value |
| Central console for many computers | Yes, self-hosted on your own server. Metadata only | Yes, usually in the vendor cloud |
| Detects deleted or edited audit records across the fleet | Yes, every record is linked and checked | Rarely |
| Clear fix when a key is blocked | Yes, links to rotate that exact key | Usually a generic block message |
| SOC 2 report | Not yet. See our [readiness mapping](docs/SOC2_READINESS.md) | Usually yes |

A sourced, vendor-by-vendor comparison is on the [Veil website](https://frankemsinwa.github.io/veil-releases/#compare).

---

## For IT and security teams

<img src="assets/app-activity.webp" alt="Veil activity view with receipts" width="100%" />

- **Silent install.** `msiexec /i Veil.msi /qn /norestart` through Intune, SCCM or Group Policy.
- **Locked policy.** Set `PolicyJson` under `HKLM\Software\Policies\Veil` or ship `%ProgramData%\Veil\policy.json`. Users cannot pause protection or weaken the policy.
- **SIEM export.** Splunk HEC, syslog, webhook or JSONL through a bounded queue that never slows requests. Events carry metadata only, never prompt text.
- **Veil Console.** Self-hosted dashboard for every computer: status, policies per group, alerts, activity and an evidence pack. See [Veil Console](docs/CONSOLE.md).
- **Evidence.** Records support SOC 2, ISO 27001, GDPR and NDPA controls. See how in [SOC 2 readiness](docs/SOC2_READINESS.md). Veil itself does not have a SOC 2 report yet.

Guide: [Enterprise deployment](docs/ENTERPRISE_DEPLOYMENT.md).

---

## Pricing

| | Community | Pro | Enterprise |
| :--- | :--- | :--- | :--- |
| Price | **Free** | **$12 / month** or $120 / year<br/><sub>₦18,000 / month or ₦180,000 / year</sub> | **$18 / seat / month** or $180 / seat / year<br/><sub>₦27,000 / seat / month or ₦270,000 / seat / year</sub> |
| Local inspection, all 48 detectors, entropy scanner | ✓ | ✓ | ✓ |
| Streaming restore | ✓ | ✓ | ✓ |
| Connected AI tools | 1 | Unlimited | Unlimited |
| Custom dictionary and confidential-document matching | | ✓ | ✓ |
| Audit export | | ✓ | ✓ |
| Veil Console (self-hosted), alerts and evidence pack | | | ✓ |
| Locked managed policy, SIEM export, MSI fleet rollout | | | ✓ |
| Priority support | | | ✓ |

No minimum seats and no sales call. Teams over 100 seats can ask for 25% off; schools, nonprofits and open-source maintainers can ask for 50% off. Each payment covers one month or one year and nothing renews by surprise.

Every install starts with a 30-day Pro trial, once per device. Pay by card or bank transfer through Paystack from inside the app. For Enterprise, [open an enterprise request](https://github.com/Frankemsinwa/veil-releases/issues/new?template=enterprise.yml).

---

## Documentation

| Guide | What is inside |
| :--- | :--- |
| [Getting started](docs/GETTING_STARTED.md) | Install, connect your first tool, choose a policy |
| [Connecting your tools](docs/CLIENTS.md) | Codex, Cursor, Claude Code, Continue, Aider, OpenCode, Antigravity, environment variables, browser |
| [Detection coverage](docs/DETECTION_COVERAGE.md) | Every detector, its validator and how false positives are handled |
| [Enterprise deployment](docs/ENTERPRISE_DEPLOYMENT.md) | MSI, managed policy reference, SIEM event format |
| [Veil Console](docs/CONSOLE.md) | Host the console, add computers, alerts, roles, evidence, backup |
| [SOC 2 readiness](docs/SOC2_READINESS.md) | How Veil maps to SOC 2 controls, and our honest status |
| [Threat model](docs/THREAT_MODEL.md) | What Veil defends against and where protection ends |
| [Verify a download](docs/VERIFY_DOWNLOAD.md) | Checksums, signatures and the interception certificate |
| [Privacy](docs/PRIVACY.md) | Exactly what Veil stores and what it never sends |
| [Security policy](SECURITY.md) | How to report a vulnerability |
| [Changelog](CHANGELOG.md) | What changed in each release |
| [License](LICENSE.md) | Terms for using Veil |

---

## FAQ

<details>
<summary><b>Does Veil see or store my prompts?</b></summary>
<br/>
No. Prompts are inspected in memory on your computer. Placeholder values live in RAM only and expire after 30 minutes. Receipts record counts and types, never the text.
</details>

<details>
<summary><b>Will my AI tool still give useful answers?</b></summary>
<br/>
Yes. The model sees consistent placeholders such as <code>[EMAIL_001]</code>, so it can still reason about the data, and Veil restores the real values in the reply.
</details>

<details>
<summary><b>What happens if Veil finds a live API key?</b></summary>
<br/>
Under the Strict and Balanced policies the request is blocked and your tool receives a clear error explaining what was found. Under Permissive the key is replaced with a placeholder instead.
</details>

<details>
<summary><b>Why does Windows warn me when I run the installer?</b></summary>
<br/>
Releases are not code-signed yet. Verify the SHA-256 against <code>SHA256SUMS.txt</code> from the same release before running it. See <a href="docs/VERIFY_DOWNLOAD.md">Verify a download</a>.
</details>

<details>
<summary><b>Does Veil have a SOC 2 report?</b></summary>
<br/>
Not yet. A SOC 2 report can only come from an independent audit firm, and we will not claim one before we have it. Because prompts never reach Veil's servers and the console runs on yours, Veil adds very little to your own audit scope. See <a href="docs/SOC2_READINESS.md">SOC 2 readiness</a>.
</details>

<details>
<summary><b>Where does the Veil Console run?</b></summary>
<br/>
On your own server or cloud account, using Docker. It never contacts Veil. Computers send it only metadata, never prompt text. See <a href="docs/CONSOLE.md">Veil Console</a>.
</details>

<details>
<summary><b>Is Veil open source?</b></summary>
<br/>
No. Veil is proprietary software. The Community plan is free to use, and this repository hosts the official releases and documentation. See <a href="LICENSE.md">LICENSE.md</a>.
</details>

---

<div align="center">
<sub>Veil · local privacy gateway for AI · © 2026 Veil. All rights reserved.</sub>
</div>
