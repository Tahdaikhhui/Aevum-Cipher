# Aevum Continuum — experimental research agenda

Status: proposal, not a new proven algorithm. Never use research candidates for real secrets.

## Historical lessons
Shannon (1949): information-theoretic security requires appropriate key entropy. Diffie–Hellman (1976), RSA (1977), Shor (1994): computational hardness can change. SIKE and Rainbow failures (2022): public cryptanalysis is essential. NIST FIPS 203–205 (2024): standardized PQC. HQC selection (2025): independent code-based assumptions can complement lattices.

## Research hypothesis
Evaluate a multi-assumption KEM envelope with lattice and code-based components, and independently authenticated context. Goal: confidentiality if at least one component remains secure under explicitly stated adversary and combiner assumptions. This is an established research direction, not a novelty claim. Do not simply concatenate secrets and assume security. Follow vetted hybrid combiner specifications, bind recipient keys, ciphertexts, suite identifiers and context, and test downgrade resistance. Evaluate ML-KEM and HQC only when mature implementations and applicable standards are available. Evaluate ML-DSA and SLH-DSA for separate sender authentication. Consider threshold custody and offline recovery separately from cryptographic strength.

## Research gates
Define IND-CCA security game and quantum adversary model; survey existing schemes and establish novelty; specify algorithms and serialization; develop proof or identify counterexamples; publish deterministic known-answer vectors; independent cryptanalysis and implementation review; fuzz parsing and malformed inputs; test timing and memory; benchmark costs; publish versioned paper and code. No deployment of experimental algorithms until review.

## Limits
No general tier called beyond PQC. Information-theoretic secrecy (one-time pad) needs a truly random secret as long as the message, securely distributed and never reused, and separate authentication. QKD requires specialized physical hardware and authenticated channels. Neither is a browser-only replacement for public-key encryption.

## References
- https://csrc.nist.gov/pubs/fips/203/final
- https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption
- https://www.rfc-editor.org/info/rfc9958/
- https://datatracker.ietf.org/doc/html/rfc9794
- https://www.nsa.gov/Cybersecurity/Quantum-Key-Distribution-QKD-and-Quantum-Cryptography-QC/
