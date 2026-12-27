# Contributing

Thanks for helping improve egypt-id-js! Contributions in English or Arabic
are welcome.

## Setup

```bash
git clone https://github.com/mohmad-dev/egypt-id-js.git
cd egypt-id-js
npm ci
npm test
npm run typecheck
npm run build
```

Node 18+ is required. The library has zero runtime dependencies — please
keep it that way.

## What is in scope

This package has one job: parse and structurally validate 14-digit Egyptian
National IDs correctly and predictably. The most valuable contributions are:

- Correctness fixes and edge cases (calendar dates, century handling,
  governorate codes, Eastern Arabic digits, reference-date behavior).
- Tests that pin down real behavior, especially regressions.
- Documentation and realistic usage examples (form validation, React/Next.js).
- Packaging, types, and CI improvements.

### API surface policy

Every exported helper is a permanent maintenance and compatibility cost, so
the bar for new API is deliberately high:

- Open an issue first and describe a concrete use case that the existing
  exports (`parseEgyptId`, `tryParseEgyptId`, `validateEgyptIdDetailed`, …)
  cannot already serve in a line or two.
- One-line derivations of fields already present on `EgyptIdInfo`
  (e.g. another `isBornIn…` / `getBirth…` variant) will normally be declined,
  however well implemented. Prefer composing the existing API in your app.
- New helpers must follow the existing conventions: never throw on invalid
  IDs (return `null`, or `false` for predicates), accept an explicit
  `referenceDate` where "today" matters, and be covered by tests using
  synthetic IDs only.

## Pull requests

- Keep the PR focused on one change; explain what you verified
  (`npm test`, `npm run typecheck`, `npm run build`).
- Add or update tests for any behavior change, and keep the parser strict:
  invalid IDs should fail validation, not be silently corrected.
- Never paste a real person's national ID into issues, tests, or PRs — use
  clearly synthetic numbers.
- Add a bullet under `## Unreleased` in `CHANGELOG.md`. Version bumps,
  tags, and npm releases are done by the maintainer, batching changes
  instead of releasing per PR.
- By contributing you agree your contribution is licensed under the MIT
  License, the same license as the project.

## Security issues

See [SECURITY.md](SECURITY.md) — report privately, never in a public issue.
