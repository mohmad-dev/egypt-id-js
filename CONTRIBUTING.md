# Contributing

Thanks for helping improve egypt-id-js! Contributions in English or
Arabic are welcome, and first-time contributors are especially
encouraged — look for issues labeled
[`good first issue`](https://github.com/mohmad-dev/egypt-id-js/labels/good%20first%20issue).

Please read the [Code of Conduct](CODE_OF_CONDUCT.md) before
participating. For security issues, follow [SECURITY.md](SECURITY.md)
instead of opening a public issue.

## Setup

```bash
git clone https://github.com/mohmad-dev/egypt-id-js.git
cd egypt-id-js
npm install
npm test
npm run typecheck
npm run build
```

Node 18+ is required. The library has zero runtime dependencies —
please keep it that way. CI runs typecheck, tests, and build on
Node 18, 20, and 22 for every pull request.

## Before you start

- Comment on the issue you want to work on so two people don't build
  the same thing. One claimed issue per person at a time keeps room
  for more contributors.
- For a new helper or behavior change without an existing issue, open
  an issue first so the API shape can be agreed before you write code.
- Keep each pull request focused on one change.

## Pull request checklist

- [ ] Tests added or updated for any behavior change, covering valid,
      boundary, and invalid inputs.
- [ ] `npm test`, `npm run typecheck`, and `npm run build` pass locally.
- [ ] New or changed public API is exported from `src/index.ts` and
      documented in the README with a short example.
- [ ] The parser stays strict: invalid IDs fail validation rather than
      being silently corrected, and helpers return `null`/`false` for
      invalid input instead of throwing (unless the existing API for
      that area throws).
- [ ] Dates are handled in UTC, consistent with the existing helpers.
- [ ] Only clearly synthetic National ID numbers are used in tests,
      docs, and examples — never a real person's ID.
- [ ] CHANGELOG is left to the maintainer, who records releases and
      credits contributors there.

## API surface policy

Every exported helper is a permanent maintenance and compatibility cost, so
the bar for new API is deliberately high: open an issue first with a concrete
use case the existing exports cannot already serve in a line or two. One-line
derivations of fields already present on `EgyptIdInfo` will normally be
declined, however well implemented — prefer composing the existing API.

## Good first contributions

- More test cases for governorate codes, century handling, and
  invalid IDs.
- Usage examples (form validation, React/Next.js).
- Docs fixes, including Arabic documentation improvements.

## Background

For how the 14-digit ID is structured and exactly what this library
does and does not validate, see [docs/id-format.md](docs/id-format.md).
