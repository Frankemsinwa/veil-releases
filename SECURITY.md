# Security Policy

## Reporting a vulnerability

Please do **not** open a public issue for security problems.

- Use GitHub's private advisory form: **Security → Report a vulnerability** on this repository, or
- Email **frankemesinwa@gmail.com** with the subject `VEIL SECURITY`.

Include the version (`veil doctor` prints it), steps to reproduce and the impact you observed.

| Stage | Target |
| :--- | :--- |
| Acknowledgement | within 3 business days |
| Triage and severity assessment | within 7 days |
| Fix for critical / high issues | as fast as possible, normally within 30 days |

We will credit reporters in the release notes unless you prefer to stay anonymous. Good-faith research within this policy will not be pursued legally.

## In scope

- Detection bypasses that let a supported secret type reach a provider under the STRICT policy
- Placeholder vault leaks (restored values reaching the provider or another session)
- Weaknesses in the interception certificate (name constraints, key storage, rotation)
- Local API issues: DNS rebinding, cross-origin requests, unauthenticated state changes from a web page
- Audit ledger forgery that `veil audit --verify` fails to detect without access to the install key
- Managed-policy bypass by a standard (non-admin) user
- License server: payment verification, license issuance, webhook signature checks
- Release pipeline / supply-chain issues

## Out of scope

- Attacks that require code execution as the same OS user or as administrator (see docs/THREAT_MODEL.md)
- Bypassing client-side license checks by modifying the binary
- Missing detection for formats Veil does not claim to support (feature requests are welcome)
- Denial of service against your own local instance

## Supported versions

Only the latest release receives security fixes.
