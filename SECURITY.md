# Security

## Reporting

Please report vulnerabilities privately through [GitHub's security advisories](../../security/advisories/new), not in a public issue. I'll reply as soon as I can.

## What to know before you pair

T3 Glasses holds a token for your T3 Code server. With `orchestration:operate`, that token can start agents on the server, including in full-access mode. Voice has no speaker check.

- Pair with only the scopes the app needs (see [docs/SETUP.md](docs/SETUP.md)) and a short TTL.
- Reach the server over HTTPS, for example through Tailscale or a tunnel. Don't expose it to the open internet.
- Treat the paired phone like an SSH key. Revoke its session in T3 if you lose it.

The token is stored in the iOS Keychain or Android Keystore. The app never logs tokens, audio, transcripts or images.
