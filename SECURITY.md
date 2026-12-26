# Security Policy

GovTrabaho handles sensitive personal information on the user's own device. We take security reports seriously.

## Reporting a vulnerability

Please **do not open a public issue.** Report privately through
[GitHub Security Advisories](https://github.com/Cyrus-Ivan/govtrabaho/security/advisories/new).

Include steps to reproduce and the impact. You can expect an acknowledgement within 7 days.

## Scope

- Anything that could leak form data off the device, or expose it to other sites or scripts
- Content Security Policy or header weaknesses (`public/_headers`)
- Malicious save files (`.govtrabaho`) or imported files that execute code or corrupt data

## How save files are opened

`.govtrabaho` files are untrusted input. When opening one, GovTrabaho:

- rejects files over 20 MB before reading them
- parses them with `JSON.parse` only. Nothing in a file is ever executed.
- validates the structure and the full profile with strict schemas (`src/session/format.ts`, `src/model/schema.ts`)
- verifies a SHA-256 checksum, so damaged or edited files are refused
- accepts only base64 JPEG, PNG or WebP images (max 5 MB and 25 megapixels each), never SVG or HTML
- limits how much key-derivation work an encrypted file can ask for
- refuses files from a newer app version instead of guessing

Passphrase-protected files use PBKDF2-SHA-256 (600,000 iterations) and AES-256-GCM through the browser's
WebCrypto API. Passphrases are kept in memory only, never stored.

## Supported versions

Only the latest deployed version is supported.
