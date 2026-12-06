# Privacy

Veil is built so that we never need your data. This page lists exactly what stays on your computer and the few cases where Veil makes a network connection of its own.

## What Veil never does

- It never sends your prompts, files or detected values to Veil or anyone other than the AI provider your tool was already calling.
- It never writes prompt text or detected values to disk. Logs pass through a scrubber.
- It has no analytics, telemetry or tracking.

## What stays on your computer

All under `%USERPROFILE%\.veil` unless noted.

| Data | Purpose | Protection |
| :--- | :--- | :--- |
| Placeholder map | Restoring real values in replies | RAM only, AES-256-GCM per session, expires after 30 minutes |
| Audit receipts (`audit_ledger.db`) | Proof of what was blocked or replaced | Metadata only: time, provider, model, policy, action, counts, entity types. HMAC-chained |
| Ledger key (`audit_ledger.key`) | Signing receipts | Encrypted with Windows DPAPI |
| Interception CA (`ca\`) | Optional system proxy | Private key encrypted with DPAPI |
| Allow-list | Values you marked safe | Salted HMAC only, never the value |
| Custom dictionary and knowledge vault (Pro) | Your own sensitive terms and documents | Local files, embeddings computed on device |
| License (`license.json`) | Plan status | Ed25519-signed token |
| Tool config backups | Restoring configs on disconnect | Saved as `<file>.veil.bak` next to the original |

## Network connections Veil makes itself

| When | Where | What is sent |
| :--- | :--- | :--- |
| You use a connected tool | The AI provider the tool was already using | The sanitised request |
| You buy or activate a plan | The Veil license server and Paystack | Your email and payment reference. Card details go only to Paystack |
| Your admin configured a SIEM | Your organisation's SIEM | Receipt metadata as described in [Enterprise deployment](ENTERPRISE_DEPLOYMENT.md#event-format-veilauditv1) |
| Your admin connected a Veil Console | Your organisation's own console server, every 60 seconds | Computer name, signed-in username, Windows and Veil version, policy, whether protection is on, connected tool names and receipt metadata. Never prompt text or detected values. See [Veil Console](CONSOLE.md#what-the-console-receives) |

Nothing else. There is no background update check in the current release. New versions are published in this repository.

## Removing everything

Uninstall Veil from Windows Settings, which disconnects all tools and removes the certificate, then delete `%USERPROFILE%\.veil`.

## Contact

Privacy questions: [open an issue](https://github.com/Frankemsinwa/veil-releases/issues). Please do not include personal data in public issues.
