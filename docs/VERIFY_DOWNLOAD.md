# Verify a download

Every release in this repository attaches `SHA256SUMS.txt` and a CycloneDX software bill of materials (`veil-sbom.cdx.json`). Both are produced by the same GitHub Actions run that built the installers, after the full test suite and the detection benchmark pass.

## 1. Check the checksum

Download the file and [SHA256SUMS.txt](https://github.com/Frankemsinwa/veil-releases/releases/latest/download/SHA256SUMS.txt) from the **same** release, then run:

```powershell
Get-FileHash .\VeilSetup.exe -Algorithm SHA256
```

The hash (case does not matter) must match the `VeilSetup.exe` line. To check every file at once:

```powershell
Get-Content .\SHA256SUMS.txt | ForEach-Object {
  $hash, $name = $_ -split '\s+', 2
  if (Test-Path $name) {
    $ok = (Get-FileHash $name -Algorithm SHA256).Hash -eq $hash
    "{0,-22} {1}" -f $name, ($(if ($ok) { 'OK' } else { 'MISMATCH - do not run' }))
  }
}
```

If anything does not match, delete the file and [open an issue](https://github.com/Frankemsinwa/veil-releases/issues).

## 2. Check the signature

```powershell
Get-AuthenticodeSignature .\VeilSetup.exe | Format-List Status, SignerCertificate
```

Current releases are **not code-signed** and show `NotSigned`. That is why SmartScreen may warn on first run. When signing is introduced, `Status` must be `Valid` and the release notes will name the publisher certificate.

## 3. Review dependencies

`veil-sbom.cdx.json` lists every Python package bundled in the build with its version. Load it into any CycloneDX tool (for example Dependency-Track or `cyclonedx-cli`) to check for known vulnerabilities.

## 4. Check the interception certificate (only if you enabled the system proxy)

```powershell
veil proxy ca-info
```

The root's name constraints should list only AI provider domains and exclude all IP addresses. Its fingerprint should match the "Veil Local Security CA" entry in `certmgr.msc` under Trusted Root Certification Authorities. Remove it any time with `veil proxy uninstall-ca`.
