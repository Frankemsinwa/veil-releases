# Veil desktop updates

Veil checks the latest stable release published in the public
`Frankemsinwa/veil-releases` repository.

## Runtime behavior

- The desktop UI checks shortly after startup and every six hours.
- Settings → About → Check for updates performs an on-demand check.
- An available release appears in the in-app update banner.
- The updater chooses the package for the current OS and CPU architecture.
- Before handing a package to the operating system, Veil streams the download
  to a temporary file and verifies it against GitHub's SHA-256 asset digest.
- The updater does not install a release if the asset is missing, the digest
  is missing, or the digest does not match.

## Release asset names

The release workflow must keep these names stable:

| Platform | Asset |
|---|---|
| Windows x64 | `VeilSetup.exe` |
| macOS Apple Silicon | `Veil-macos-arm64.pkg` |
| macOS Intel | `Veil-macos-x86_64.pkg` |
| Debian / Ubuntu x64 | `Veil-linux-amd64.deb` |
| Fedora / RHEL x64 | `Veil-linux-x86_64.rpm` |
| Other Linux x64 | `Veil-x86_64.AppImage` |

GitHub's Releases API must expose a `sha256:<hex>` digest for each installer
asset. Keep the public release repository public so installed clients can
check and download releases without authentication.

## Platform installation behavior

- Windows installs created with the recommended Inno Setup installer use
  quiet upgrade flags. The updater detects and preserves the existing install
  directory and per-user/all-users scope; the installer closes Veil during
  replacement and restarts it.
- Windows installations deployed through MSI are not silently overwritten by
  the Inno Setup updater. They are directed to the official release page so
  the user or IT administrator can apply the MSI through the normal deployment
  process.
- macOS opens the signed/unsigned PKG in Installer; the user completes the
  authorization prompts and reopens Veil.
- Debian/RPM packages open through the desktop package handler so the user
  authorizes the system package installation.
- AppImage updates replace the currently running AppImage file atomically.
  The user quits Veil and launches it again.

## First updater-enabled release

Versions installed before the updater code exists cannot update themselves.
Users on those older builds must install the first updater-enabled release
manually. Subsequent compatible releases can be discovered from inside Veil.

## Security and data

The updater only downloads assets from the official public release URL and
checks their SHA-256 digest before launching an installer. It does not transmit
local prompts, audit records, vault data, license keys, or settings. Installers
must continue to upgrade the existing application in place and must not remove
Veil's per-user data directory.

## Verification checklist before publishing

1. Build all platform assets with the release workflow.
2. Confirm each installer appears on the public GitHub release and has a
   SHA-256 digest in the Releases API.
3. Install the previous version on a clean test machine for each platform.
4. Publish a newer test release and confirm the banner, version comparison,
   correct asset selection, checksum failure handling, and installer handoff.
5. Confirm the upgraded app reports the new version and retains local data,
   license state, and settings.
