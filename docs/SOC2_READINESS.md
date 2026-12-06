# SOC 2 readiness

## Where we stand

**Veil does not have a SOC 2 report yet.** A SOC 2 report can only be issued by an independent CPA firm after it audits a company's controls. Nobody can write one for themselves, and we will not claim one until we have it.

This page explains:

1. Why Veil's design keeps your own SOC 2 scope small
2. Which Veil features give your auditor evidence for your controls
3. What Veil, as a vendor, is doing to get its own report

If your security team needs something today, ask for our security questionnaire answers (SIG Lite or CAIQ) through an [enterprise request](https://github.com/Frankemsinwa/veil-releases/issues/new?template=enterprise.yml).

## Why Veil keeps your scope small

Most AI data-protection tools send your prompts to their cloud to be checked. That makes them a subprocessor of your most sensitive data, and their SOC 2 report becomes critical to your own audit.

Veil works differently:

- Prompts are checked **on the computer** that sends them. They are never sent to Veil.
- The Veil Console is **self-hosted**: it runs on your server and never contacts us.
- The console only receives metadata (counts, data types, results). See [what the console receives](CONSOLE.md#what-the-console-receives).
- The only Veil services involved are license checks and payment (Paystack). Neither sees prompts or detected values.

So Veil is a tool inside your environment, closer to an endpoint agent than a cloud processor. Your auditor will still review it as a vendor, but no customer data flows through Veil's systems.

## How Veil supports your controls

Mapped to the 2017 Trust Services Criteria (revised 2022).

| Criteria | What it asks for | What Veil provides | Evidence |
| :--- | :--- | :--- | :--- |
| CC1.4, CC2.2 | People know the security rules | The app shows who manages it (`organization`) and explains every block in plain language | Screenshots, policy file |
| CC3.2, CC3.4 | Assess risks such as new technology | Activity view shows which AI services are used across the company and what data goes into them | CSV export, Overview |
| CC5.2, CC5.3 | Technology controls and policies are deployed | One policy pushed to every computer from the console, locked so staff cannot weaken it | Evidence pack: `policies`, `devices[].policy_current` |
| CC6.1 | Logical access to sensitive data is restricted | Secrets are blocked and personal data is replaced before it leaves the computer | Activity records, detection coverage |
| CC6.2, CC6.3 | Access is granted and removed properly | Console roles (admin or viewer), disable accounts, remove computers | Evidence pack: `admins`, `admin_activity` |
| CC6.6 | Protection against threats from outside the boundary | Only the approved AI service gets each credential. Unknown encodings are refused (fail-closed) | [Threat model](THREAT_MODEL.md) |
| CC6.7 | Data is protected when sent to other parties | Sensitive values are removed before the request reaches the AI provider | Activity records: `redaction_count`, `entity_types` |
| CC6.8 | Unauthorized software is prevented or detected | SHA-256 checksums and a software bill of materials (SBOM) for every release, built by GitHub Actions from source. Code signing certificate: planned | [Verify a download](VERIFY_DOWNLOAD.md), `veil-sbom.cdx.json` |
| CC7.2 | System activity is monitored for anomalies | Alerts for paused protection, missed check-ins, policy drift and tampered records | Evidence pack: `alerts` |
| CC7.3, CC7.4 | Security events are evaluated and handled | Alerts show who resolved them and when. SIEM export to Splunk, syslog or a webhook | Evidence pack: `alerts[].resolved_at` |
| CC8.1 | Changes are authorized and recorded | Every console change is logged with person, time and IP address | Evidence pack: `admin_activity` |
| C1.1, C1.2 | Confidential information is protected and disposed of | Values are hidden in a session vault on the computer and never written to disk in plain text. Console retention deletes old activity | [Privacy](PRIVACY.md), retention setting |
| PI1.4, PI1.5 | Records are complete and accurate | Each audit record is signed with HMAC and linked to the previous one. Deletions or edits are detected on the computer and by the console | Evidence pack: `event_totals.chain_breaks` |

Download the evidence pack from **Settings & evidence** in the console. It is one JSON file you can attach to an audit request.

## Veil's own path to a SOC 2 report

| Step | Status |
| :--- | :--- |
| Security design: local-only inspection, self-hosted console, signed licenses, tamper-evident audit records, threat model | Done |
| Written policies (access control, change management, incident response, vendor management) | In progress |
| Pick a compliance platform (for example Vanta, Drata or Secureframe) to collect evidence continuously | Planned |
| Windows code signing certificate | Planned |
| Penetration test by an independent firm | Planned |
| SOC 2 Type I (controls are designed correctly on one date) | Planned |
| SOC 2 Type II (controls worked over 3 to 12 months) | Planned after Type I |

We will update this page and the [Trust page](https://frankemsinwa.github.io/veil-releases/trust.html) at each step. When a report exists, it will be shared under NDA on request.

## Questions

Use the [enterprise request form](https://github.com/Frankemsinwa/veil-releases/issues/new?template=enterprise.yml) or report security issues privately through [GitHub security advisories](https://github.com/Frankemsinwa/veil-releases/security/advisories/new).
