# Detection coverage

Veil ships 48 validated detectors plus an entropy scanner. Pro adds your own dictionary and on-device similarity matching. Everything runs locally.

## How a finding is confirmed

A match alone is not enough. Each detector adds at least one of:

- **A fixed prefix or structure** that the issuer documents (for example `sk-ant-`, `github_pat_`, `AKIA`, `xoxb-`).
- **A checksum.** Payment cards pass Luhn and issuer-prefix checks. IBANs pass mod-97 and the per-country length.
- **Required context.** Nigerian NIN and BVN, passports and dates of birth only match next to a label such as "BVN" or "date of birth". An 11-digit number on its own is ignored.
- **Placeholder filtering.** Values such as `changeme`, `your-api-key`, `${SECRET}`, `process.env.X`, `xxxx` and `example...` are not treated as credentials.

Bounded patterns with no nested quantifiers keep scanning linear. Release builds feed 50 KB worst-case inputs to every detector to rule out ReDoS stalls.

## Detectors

| Category | Type | Default action (Strict) |
| :--- | :--- | :--- |
| AI provider keys | OpenAI (`sk-`, `sk-proj-`, service account, admin), Anthropic, OpenRouter, Groq, xAI, Hugging Face | Block |
| Cloud | AWS access key, AWS secret key (with context), Google API key, Google OAuth client secret, Azure connection strings and SAS, DigitalOcean, Supabase, Databricks | Block |
| Code and registries | GitHub classic and fine-grained tokens, GitLab tokens, npm, PyPI | Block |
| Payments | Paystack secret keys, Stripe secret, restricted and webhook keys, Flutterwave, Shopify | Block |
| SaaS and messaging | Slack tokens, Slack webhooks, Discord webhooks, Telegram bot tokens, Twilio, SendGrid, Mailgun, Linear, Notion, Atlassian | Block |
| Generic credentials | Private keys (PEM, OpenSSH, PGP, including inside JSON service-account files), JWTs, database URIs with an embedded password, `password = "..."` style assignments | Block |
| Personal data | Email address, phone number, payment card (including Verve), IBAN, US SSN (invalid ranges filtered), Nigerian NIN, Nigerian BVN, UK National Insurance number, passport number, date of birth | Replace with placeholder |
| Network | IPv4 and IPv6 (loopback and RFC 5737 documentation ranges ignored) | Replace under Strict, allow under Balanced |
| Unknown secrets | High-entropy strings of 20+ characters (Shannon entropy above 4.2 bits per character) | Block |
| Your dictionary (Pro) | Project code names, client names, internal hostnames you add | Replace |
| Confidential documents (Pro) | Text similar to documents you add to the local knowledge vault, matched with an on-device embedding model | Replace |

## Accuracy

The release pipeline runs a labelled corpus of realistic prompts plus hard negatives (UUIDs, git SHAs, file hashes, version strings, prices, placeholders and documentation samples). A build fails if precision or recall drops below 97%.

Latest result: 82 documents, 48 types, precision 1.000, recall 1.000, about 0.05 ms per document.

That corpus was written alongside the detectors, so read it as a regression gate rather than an independent benchmark. Real-world recall will be lower, especially for secrets with no fixed prefix. If Veil misses something or flags something harmless, please [open an issue](https://github.com/Frankemsinwa/veil-releases/issues/new?template=detection.yml) with an anonymised sample.

## False positives

Mark a harmless value as safe from **Activity**. Veil stores only an HMAC of the value with a per-install salt, never the value itself. Credentials cannot be allow-listed.
