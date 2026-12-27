# Security Policy

## Supported versions

Only the latest published release of `@mohmad-dev/egypt-id-js` receives
security fixes. Please upgrade to the latest version before reporting an
issue that may already be fixed.

| Version | Supported |
| ------- | --------- |
| Latest 1.x release | Yes |
| Older releases | No |

## Reporting a vulnerability

Please **do not** open a public issue for a security vulnerability.

Report it privately through GitHub's private vulnerability reporting:
**Security tab -> Report a vulnerability** on this repository
(https://github.com/mohmad-dev/egypt-id-js/security/advisories/new).

Include, where possible:

- A description of the issue and its impact
- Steps to reproduce, using **fabricated** National ID numbers only
- The package version and runtime (Node.js / browser) affected

You can expect an initial response within a few days. Once a fix is
released, the advisory will be published with credit to the reporter
unless anonymity is requested.

## Scope and privacy notes

- This library runs entirely locally: it makes no network requests,
  stores nothing, and has zero runtime dependencies.
- It performs **structural validation only**. The final check digit is
  not verified (its algorithm is not publicly documented), so a
  successful parse means "well-formed", never proof that an ID was
  issued or belongs to the person presenting it. Do not use this
  package as an identity-verification control.
- Egyptian National IDs are sensitive personal data. Never paste a real
  person's ID into issues, pull requests, tests, logs, or screenshots.
  Use clearly synthetic numbers, and use the `maskEgyptId` helper when
  an ID must appear in logs or a UI.
