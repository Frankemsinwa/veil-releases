# Enterprise deployment

This guide covers rolling Veil out to a fleet, locking its policy, managing it from the Veil Console and sending decisions to your SIEM. Managed policy, the Veil Console, SIEM export and MSI fleet deployment are part of the Enterprise plan.

For a single dashboard across all computers, set up the self-hosted [Veil Console](CONSOLE.md) and add its `console` block to the policy below.

## 1. Install silently

Use `Veil.msi` from the [latest release](https://github.com/Frankemsinwa/veil-releases/releases/latest).

```powershell
msiexec /i Veil.msi /qn /norestart /l*v "%TEMP%\veil-install.log"
```

| Tool | How |
| :--- | :--- |
| Microsoft Intune | Add a Windows app (line-of-business), upload `Veil.msi`. Intune detects the product code automatically |
| Configuration Manager (SCCM) | Create an application from the MSI with the command line above |
| Group Policy | Computer Configuration → Policies → Software Settings → Software installation → New package |

Uninstall: `msiexec /x Veil.msi /qn`. Uninstalling restores every tool configuration Veil changed.

Verify the MSI checksum before you distribute it. See [Verify a download](VERIFY_DOWNLOAD.md).

## 2. Lock the policy

Veil reads a JSON policy from, in order:

1. Registry: `HKLM\Software\Policies\Veil`, string value `PolicyJson`
2. File: `%ProgramData%\Veil\policy.json`

Standard users cannot write to either location. When a managed policy is present, the desktop app, local API and CLI refuse changes that conflict with it (HTTP 403).

```json
{
  "organization": "Example Ltd",
  "policy": "STRICT",
  "lock_policy": true,
  "disable_pause": true,
  "lock_proxy": true,
  "siem": {
    "jsonl_path": "C:/ProgramData/Veil/audit.jsonl",
    "splunk_hec_url": "https://splunk.example.com:8088/services/collector/event",
    "splunk_hec_token": "<token>",
    "webhook_url": "https://siem.example.com/ingest/veil",
    "syslog": "10.0.0.5:514"
  }
}
```

| Key | Type | Meaning |
| :--- | :--- | :--- |
| `organization` | string | Shown in the app so users know who manages it |
| `policy` | `STRICT`, `BALANCED`, `PERMISSIVE` | Enforced policy level |
| `lock_policy` | bool | Users cannot change the level. Defaults to `true` when `policy` is set |
| `disable_pause` | bool | Users cannot pause protection |
| `lock_proxy` | bool | Users cannot turn off the system proxy or remove the certificate |
| `siem` | object | Any combination of the destinations below |
| `console` | object | `url` and `enrollment_token` of your [Veil Console](CONSOLE.md). Policies set in the console then take priority over `policy`, `lock_policy`, `disable_pause` and `lock_proxy` |

Deploy it with Intune (a PowerShell script or a custom OMA-URI registry setting), Group Policy Preferences (Registry item) or by copying `policy.json`.

```powershell
# Example: write the policy to the registry
$json = Get-Content .\policy.json -Raw
New-Item -Path 'HKLM:\Software\Policies\Veil' -Force | Out-Null
Set-ItemProperty -Path 'HKLM:\Software\Policies\Veil' -Name PolicyJson -Value $json
```

Check what is enforced on a machine: `GET http://127.0.0.1:8080/api/managed-policy`. SIEM tokens are never returned.

## 3. Send decisions to your SIEM

| Destination | Key | Format |
| :--- | :--- | :--- |
| Splunk HTTP Event Collector | `splunk_hec_url` and `splunk_hec_token` | HEC event JSON |
| Webhook | `webhook_url` | JSON `POST` per event |
| Syslog | `syslog` (`host:port`, UDP) | JSON message |
| Local file | `jsonl_path` | One JSON event per line, for any log shipper |

Delivery uses a bounded background queue with retries. An unreachable SIEM never slows or blocks AI requests.

### Event format (`veil.audit.v1`)

```json
{
  "schema": "veil.audit.v1",
  "time": "2026-12-06T09:41:12.381000+00:00",
  "host": "LAPTOP-7Q2",
  "severity": "high",
  "receipt_id": 1842,
  "session_id": "c0d3x-5e55",
  "provider": "openai",
  "model": "gpt-5-codex",
  "policy": "STRICT",
  "action": "BLOCK",
  "redaction_count": 2,
  "secret_blocked_count": 1,
  "entity_types": ["EMAIL_ADDRESS", "STRIPE_KEY"],
  "latency_ms": 0.6,
  "previous_hash": "9b1f…",
  "record_hmac": "a91f…"
}
```

Severity is `high` when anything was blocked, `medium` when values were replaced, otherwise `info`. Events never contain prompt text or detected values. `record_hmac` and `previous_hash` let you prove the on-device ledger was not altered after export.

## 4. Operational checks

- `veil doctor` on a device checks ports, certificate, audit chain and detectors.
- `veil audit --verify` verifies the receipt chain locally.
- Users can still stop the process unless your device-management tooling prevents it. Alert on gaps in SIEM events per host.

## 5. Evidence for audits

Receipts and the locked policy can support evidence for SOC 2, ISO 27001, GDPR and the Nigeria Data Protection Act controls on data handling. Veil itself does not hold a SOC 2 report or certification today. Certification is a property of your organisation.

Questions or a pilot: [open an enterprise request](https://github.com/Frankemsinwa/veil-releases/issues/new?template=enterprise.yml).
