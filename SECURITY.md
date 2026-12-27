# Security Policy

## Supported versions

Only the latest published release of `@mohmad-dev/egypt-id-js` receives
security fixes.

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's private
vulnerability reporting for this repository
(**Security → Report a vulnerability**), rather than opening a public issue.

- Never include a real person's national ID in a report, issue, test, or PR.
  Use clearly synthetic 14-digit numbers.
- Describe the impact and a minimal reproduction with synthetic data.
- You should receive an acknowledgement within a few days. Please give the
  maintainer a reasonable chance to ship a fix before disclosing publicly.

## Scope reminder

This library performs structural validation only: it does not verify the
final check digit and cannot prove an ID was issued. Treat a successful
parse as "well-formed", not as proof of identity, and avoid logging national
IDs unmasked (`maskEgyptId` exists for that).
