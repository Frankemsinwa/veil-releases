# Veil Console

The Veil Console is one web dashboard for every computer running Veil in your company. You run it on your own server, so your data never goes to us.

From the console you can:

- See which computers are protected, paused, offline or need attention
- Push one policy to everyone, or a different policy to each group (for example, engineering or finance), and lock it
- Get alerts when a computer stops checking in, protection is paused, a policy did not apply, or audit records were deleted or changed
- Review every blocked secret and hidden value across the company, then export it as CSV
- Download one evidence file for auditors (SOC 2, ISO 27001, NDPA, GDPR)
- Give people admin (full control) or viewer (read only) access, with every admin action recorded

The console is included with the Enterprise plan. Each enrolled computer needs an Enterprise license.

## What the console receives

| Sent to the console | Never sent |
| :--- | :--- |
| Computer name, signed-in username, Windows version, Veil version | What people typed into AI tools |
| Policy in use, whether protection is on, which AI tools are connected | The values Veil hid or blocked (names, keys, card numbers) |
| For each AI request: time, AI service and model, result (clean, protected or blocked), how many items, which data types (for example `EMAIL`, `AWS_ACCESS_KEY`) | The AI's replies |
| The signature of each local audit record, so the console can tell if records go missing | Files, browsing history or anything outside AI requests |

Prompt text cannot be sent because Veil never stores it, even on the computer itself.

## 1. Run the console

You need a small Linux server or VM (1 vCPU and 1 GB RAM handles thousands of computers), Docker, and a domain name such as `veil.example.com`.

```bash
docker run -d --name veil-console --restart unless-stopped \
  -p 127.0.0.1:8443:8443 \
  -v veil-console:/data \
  -e VEIL_CONSOLE_PUBLIC_URL=https://veil.example.com \
  ghcr.io/frankemsinwa/veil-console:latest
```

Without Docker (Python 3.11 or newer, using the console source that Enterprise customers receive):

```bash
pip install -r server/console/requirements.txt
VEIL_CONSOLE_DATA_DIR=/var/lib/veil-console uvicorn server.console.app:app --host 127.0.0.1 --port 8443 --proxy-headers
```

### Settings

| Variable | Default | Meaning |
| :--- | :--- | :--- |
| `VEIL_CONSOLE_DATA_DIR` | `/data` in Docker | Where the SQLite database is kept. Back this up |
| `VEIL_CONSOLE_PUBLIC_URL` | the address in your browser | The HTTPS address computers use. Used in the policy file the console generates |
| `VEIL_CONSOLE_SETUP_TOKEN` | generated | One-time code for creating the first admin. If unset, one is printed in the log |
| `VEIL_CONSOLE_SECURE_COOKIES` | `1` | Keep at `1` in production. Set `0` only for local testing over plain HTTP |

## 2. Put it behind HTTPS

Computers only talk to the console over HTTPS. The simplest option is [Caddy](https://caddyserver.com), which gets a certificate automatically:

```
veil.example.com {
    reverse_proxy 127.0.0.1:8443
}
```

nginx, Traefik, IIS with ARR, or a cloud load balancer work too. Forward `X-Forwarded-For` and `X-Forwarded-Proto`.

## 3. Create the first admin

1. Find the setup code: `docker logs veil-console | grep "setup code"`
2. Open `https://veil.example.com`, enter the code, your organization name, email and a password (12 or more characters with upper and lower case letters and a number)
3. The setup page disappears once an admin exists

## 4. Add computers

1. In the console, open **Add devices** and create an enrollment code. Pick the group, how long it lasts and, optionally, how many computers may use it. The code is shown once.
2. Copy the policy file the console shows you and deploy it to `C:\ProgramData\Veil\policy.json` (or the registry value `HKLM\Software\Policies\Veil\PolicyJson`) with Intune, Group Policy or your usual tool:

```json
{
  "organization": "Example Ltd",
  "console": {
    "url": "https://veil.example.com",
    "enrollment_token": "vet_..."
  }
}
```

3. Restart Veil, or wait for the next sign-in. The computer appears under **Devices** within a minute.

Each computer swaps the enrollment code for its own device key the first time it connects. The key is encrypted with Windows DPAPI on that computer. Revoking an enrollment code stops new computers from joining but does not disconnect existing ones. To disconnect one computer, open it in **Devices** and choose **Remove computer**.

You can combine `console` with the other managed policy keys (`siem`, `policy`, and so on). When the console sends a policy, it takes priority over `policy`, `lock_policy`, `disable_pause` and `lock_proxy` in the file. SIEM settings always come from the file.

## How check-ins work

- Every 60 seconds each computer sends a short status message and any new audit records.
- If the console is unreachable, Veil keeps protecting the computer with the last policy it received. Records are read from the local audit ledger, so nothing is lost. The computer catches up when the console is back.
- The console checks that each record links to the one before it. A gap means records were deleted or changed on that computer, and raises a high-priority alert.
- Each computer also checks its full local ledger every 10 minutes and reports the result.

## Alerts

| Alert | Priority | Meaning |
| :--- | :--- | :--- |
| Records missing or changed | High | A new record does not link to the previous one |
| Audit trail failed check | High | The computer's own integrity check failed |
| Protection paused | Medium | Someone paused Veil on that computer. Use `disable_pause` to prevent this |
| Policy not applied | Medium | The computer is still on an older policy version after checking in |
| Stopped checking in | Low | No check-in for longer than the limit in **Settings** (15 minutes by default) |

Alerts close automatically when the problem goes away. You can also mark them resolved.

## Roles

| Role | Can do |
| :--- | :--- |
| Admin | Everything: policies, enrollment codes, removing computers, managing people, settings |
| Viewer | Look at everything and download exports. Cannot change anything |

Sessions last 12 hours. Sign-in is rate limited. Every change is listed under **Admin log** with the person, time and IP address.

## Evidence for auditors

**Settings & evidence** has two downloads:

- **Evidence pack (JSON)**: computers and their state, policies in force, alerts and when they were resolved, people with access, and the full admin log
- **All activity (CSV)**: every AI request record with its signature

These map to the controls in [SOC 2 readiness](SOC2_READINESS.md).

## Backup and retention

- All console data is one SQLite file in the data folder (`console.db`). Back it up daily with your normal tools, or `sqlite3 console.db ".backup backup.db"`.
- Activity older than the retention period in **Settings** (default 365 days) is deleted automatically.

## Security of the console

- Passwords are hashed with scrypt. Device keys and enrollment codes are stored only as SHA-256 hashes.
- Cookies are HttpOnly, Secure and SameSite=Strict. Every change needs an extra request header, which blocks cross-site request forgery.
- Strict Content Security Policy (no third-party scripts, fonts or trackers), HSTS, `X-Frame-Options: DENY`.
- The console never contacts Veil or anyone else.
