# Threat model and research gates

Version 0.3 research preview, 2026-12-15. Assets: plaintext, private-key material, passphrases, recipient identity and integrity. Attackers: passive collection now/decrypt later; active ciphertext modification and public-key substitution; stolen encrypted keys and password guessing; malicious dependency/host or browser. Trusted: authentic application bundle, OS CSPRNG, uncompromised endpoint, verified public fingerprint, libraries.

| Threat | Mitigation | Residual risk |
|---|---|---|
| Future quantum attack | ML-KEM-1024 | Lattice assumptions, implementation weaknesses |
| Classical cryptanalysis | P-384 + ML-KEM | No proof of robust composition |
| Ciphertext alteration | XChaCha20-Poly1305 with header AAD | No sender authentication |
| Key theft | scrypt and encrypted backup | Guessable passphrases |
| Malicious input | Strict schema, bounded files, canonical base64 | No exhaustive fuzzing |
| Hosted code tampering | Offline distribution, no network from UI | Initial download trust; unsigned checksums alone do not authenticate |
| Static key compromise | None | Past ciphertext exposed if recipient keys compromised |

Research plan: define single-recipient IND-CCA game and quantum queries; identify combiner assumptions; compare existing PQ/T and PQ/PQ hybrid constructions; specify serialization and domain separation; formal proof review; test ACVP ML-KEM vectors against an independent implementation; side-channel review; assess HQC only when standards and mature implementations exist. A deterministic smoke test is not an official ML-KEM KAT. XChaCha vector from expired IRTF draft appendix A.3.1, not an RFC standard. Scrypt vector RFC 7914 §12. No novel primitive or proof claimed.

References: https://www.rfc-editor.org/rfc/rfc9958.html ; https://www.rfc-editor.org/rfc/rfc9794.html ; https://csrc.nist.gov/Projects/post-quantum-cryptography/post-quantum-cryptography-standardization ; https://datatracker.ietf.org/doc/html/draft-irtf-cfrg-xchacha-03 ; https://www.rfc-editor.org/rfc/rfc7914.html .
