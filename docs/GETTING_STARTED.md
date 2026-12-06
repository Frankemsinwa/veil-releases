# Getting started

This guide takes you from download to your first protected prompt in about five minutes.

## 1. Download and verify

Download [VeilSetup.exe](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/VeilSetup.exe) and [SHA256SUMS.txt](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/SHA256SUMS.txt) from the latest release, then compare checksums in PowerShell:

```powershell
Get-FileHash .\VeilSetup.exe -Algorithm SHA256
```

The hash must match the `VeilSetup.exe` line in `SHA256SUMS.txt`. More detail in [Verify a download](VERIFY_DOWNLOAD.md).

## 2. Install

Run `VeilSetup.exe`. Builds are not code-signed yet, so SmartScreen may say "Windows protected your PC". Choose **More info**, then **Run anyway**.

The installer offers four optional tasks:

| Option | What it does |
| :--- | :--- |
| Desktop shortcut | Adds a Veil icon to the desktop |
| Launch when Windows starts | Starts Veil minimised to the tray when you sign in |
| Add the veil command to PATH | Lets you run `veil` from any new terminal |
| Install the Veil root certificate | Only needed for the transparent system proxy used by browser and desktop chat apps. Coding tools do not need it |

Prefer not to install? [Veil.exe](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/Veil.exe) runs as a portable single file.

## 3. Connect your first tool

Open Veil and go to **Connections**. Veil lists every supported tool it found on this computer. Click **Connect** next to one, then restart that tool.

Or from a terminal:

```powershell
veil clients            # list detected tools and their status
veil connect codex      # or cursor, claude_code, continue, aider, opencode, antigravity, system_env
```

Veil backs up each config before changing it. **Disconnect** (or `veil disconnect <id>`) restores the backup. Uninstalling Veil disconnects everything automatically.

Per-tool details are in [Connecting your tools](CLIENTS.md).

## 4. See it working

Open **Overview** and use the "See it working" step, or run:

```powershell
veil scan "email ada@example.org about key AKIAIOSFODNN7EXAMPLE"
```

`veil scan` inspects text locally and prints what it found. Nothing is sent anywhere.

## 5. Choose a policy

| Policy | Credentials | Personal data | IPs and hosts | Your dictionary terms |
| :--- | :--- | :--- | :--- | :--- |
| **Strict** (default) | Block | Replace | Replace | Replace |
| **Balanced** | Block | Replace | Allow | Replace |
| **Permissive** | Replace | Replace | Allow | Allow |

"Block" means the request is stopped on your computer and your tool receives an error explaining what was found. "Replace" means the value is swapped for a placeholder such as `[EMAIL_001]` and restored in the reply.

Change it in **Protection**, or with `veil start --policy BALANCED` when running headless. If your organisation set a managed policy, the choice is locked.

## 6. Useful commands

| Command | Purpose |
| :--- | :--- |
| `veil gui` | Open the desktop app |
| `veil start` | Run the gateway without a window |
| `veil status` | Show gateway, policy and proxy state |
| `veil doctor` | Check ports, certificate, audit chain and detectors |
| `veil audit --verify` | Show recent receipts and verify the hash chain |
| `veil disconnect-all` | Restore every connected tool's original config |
| `veil plans` / `veil license` | Plans, trial and license status |

## Troubleshooting

| Symptom | Fix |
| :--- | :--- |
| Tool still talks to the provider directly | Restart the tool after connecting. Most tools read their config only at start-up |
| `Connection refused` on 127.0.0.1:8080 | Veil is not running. Start it from the Start menu or run `veil start` |
| Port 8080 is already in use | Run `veil doctor` to see which process holds it |
| A harmless value keeps getting replaced | Mark it safe in **Activity**. Veil stores only a salted hash of it. Credentials cannot be allow-listed |
| `veil` is not recognised | Reinstall with "Add the veil command to PATH", or call `Veil.exe` by its full path |
