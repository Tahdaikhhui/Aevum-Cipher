# Aevum Cipher — Privacy Beyond Time

Research release candidate, formerly NovaEncryptor. New local browser workspace for text and files (32 MiB). ML-KEM-1024 + P-384 + HKDF-SHA-512 + XChaCha20-Poly1305; scrypt password protection. No uploads or telemetry. Not independently audited; use test data only.

## Build

Node 22+: cd web; npm install --ignore-scripts; npm test; npm run build. Serve dist using localhost or HTTPS. GitHub Actions validates and builds Pages; select GitHub Actions under Settings → Pages.

## Migration

Legacy engine removed. Old ciphertext is incompatible; preserve old keys and recover the old CLI from commit 3ed4f5b4aa9d2268bc393158c5af2f7255550ab9. RSA is not post-quantum secure. No forward secrecy or sender authenticity is provided by the new envelope.

See SECURITY.md and research/CONTINUUM.md. MIT license.

## Research tools
Run `npm run benchmark` in web for synthetic benchmarks. The Research panel includes a local self-check. CI publishes a downloadable offline preview artifact with SHA-256 checksums; run its serve.mjs with Node 22+ on localhost. See research/THREAT-MODEL.md. Checksums are not signatures. Repository: https://github.com/mongwoi-labs/Aevum-Cipher. Website: https://mongwoi-labs.github.io/Aevum-Cipher/ (deployment status is shown in Actions).

## Pages publishing fallback
The validation workflow also stages the compiled, tested site on the `gh-pages` branch. If custom Actions deployment fails, repository administrators can select Settings → Pages → Deploy from a branch → gh-pages → /(root) → Save. GitHub does not automatically publish branch commits made using GITHUB_TOKEN; use an authorized manual push or reconfigure/run the Pages build for later updates. The branch is generated output, not source. The public URL must be verified after deployment.

## Everyday workflow (research preview)
Create an identity once, save its public and encrypted private key, retain the passphrase separately, and restore the identity from its encrypted backup in a new session. Restore performs a local encrypt/decrypt check. Personal encryption requires confirmation of key backup; external recipients still require independent fingerprint verification. Choose a recovered filename manually. Use synthetic files until independent review; do not replace your only copy of important data.

## Stillform visual system (3.2)
An original product exhibition with code-rendered dimensional artwork, a seven-tool gallery, responsive local workspace and light/dark appearance. The visual direction references Apple-style product hierarchy and Everhold's restrained ivory/evergreen palette. No external assets or tracking are introduced; the cryptographic format and algorithms are unchanged.

## Editorial presentation (3.3)
Centered product-led landing page, three full-width feature chapters and four complementary panels. All launch controls open the real local workspace. Visual changes do not modify the cryptographic format.

## Titanium visual identity (3.4)
Neutral white, graphite and titanium surfaces with a restrained sapphire-blue accent. Original SVG artwork and light/dark palettes updated throughout. All cryptographic algorithms and file formats are unchanged. The source and root publishing assets are synchronized for this visual-only release.
