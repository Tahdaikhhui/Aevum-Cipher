# Aevum Cipher — Privacy Beyond Time

Research release candidate, formerly NovaEncryptor. New local browser workspace for text and files (32 MiB). ML-KEM-1024 + P-384 + HKDF-SHA-512 + XChaCha20-Poly1305; scrypt password protection. No uploads or telemetry. Not independently audited; use test data only.

## Build

Node 22+: cd web; npm install --ignore-scripts; npm test; npm run build. Serve dist using localhost or HTTPS. GitHub Actions validates and builds Pages; select GitHub Actions under Settings → Pages.

## Migration

Legacy engine removed. Old ciphertext is incompatible; preserve old keys and recover the old CLI from commit 3ed4f5b4aa9d2268bc393158c5af2f7255550ab9. RSA is not post-quantum secure. No forward secrecy or sender authenticity is provided by the new envelope.

See SECURITY.md and research/CONTINUUM.md. MIT license.
