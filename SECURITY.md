# Security policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Report privately through GitHub: **[Security → Report a vulnerability](https://github.com/Frankemsinwa/veil-releases/security/advisories/new)**. Only the maintainers can see the report.

Include the Veil version (`veil doctor` prints it), steps to reproduce and the impact you observed.

| Stage | Target |
| :--- | :--- |
| Acknowledgement | Within 3 business days |
| Triage and severity | Within 7 days |
| Fix for critical and high issues | As fast as possible, normally within 30 days |

Reporters are credited in the release notes unless they prefer to stay anonymous. Good-faith research that follows this policy will not be pursued legally.

## In scope

- Detection bypasses that let a supported secret type reach a provider under the Strict policy
- Placeholder vault leaks (restored values reaching the provider or another session)
- Credential routing errors, for example a Codex credential sent to a host other than the one that issued it
- Requests forwarded without inspection (fail-open behaviour)
- Weaknesses in the interception certificate: name constraints, key storage, rotation
- Local API issues: DNS rebinding, cross-origin requests, state changes triggered from a web page
- Audit ledger forgery that `veil audit --verify` fails to detect without access to the install key
- Managed-policy bypass by a standard (non-admin) user
- License server: payment verification, license issuance, webhook signature checks
- Release pipeline and supply-chain issues, including checksum mismatches in this repository

## Out of scope

- Attacks that need code execution as the same Windows user or as an administrator (see the [threat model](docs/THREAT_MODEL.md))
- Bypassing client-side license checks by modifying the binary
- Missing detection for formats Veil does not claim to support (please file a [detection request](https://github.com/Frankemsinwa/veil-releases/issues/new?template=detection.yml))
- Denial of service against your own local instance

## Supported versions

Only the latest release receives security fixes.
