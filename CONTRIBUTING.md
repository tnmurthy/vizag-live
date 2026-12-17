# Contributing

Thanks for helping improve Vizag.live. Start by opening an issue for bugs or
ideas that need discussion; small, well-scoped fixes can go straight to a pull
request.

## Development setup

Follow the current setup instructions in the [README](README.md). Work on the
frontend, backend, and database independently where possible, and avoid using
real user data or credentials in development.

## Branch and pull request workflow

1. Start from the latest `main` branch and create a focused branch, for example
   `feat/transport-updates`, `fix/mobile-navigation`, or `docs/setup-guide`.
2. Keep changes scoped to one issue or enhancement. Use clear commit messages
   and add or update tests when behavior changes.
3. Open a pull request targeting `main`. Link the related issue and explain the
   user impact, implementation, and any tradeoffs.
4. Run the relevant checks for the area you changed. Include the commands and
   results in the pull request; if a check cannot be run, say why.
5. Address review feedback before merging. Do not merge your own change unless
   a maintainer has asked you to.

## Contribution guidelines

- Follow the conventions and patterns already used in the affected area.
- Do not commit credentials, API keys, private user data, or generated build
  output.
- Do not present simulated or unverified information as live civic data.
- For changes affecting public information, cite or describe the authoritative
  source and how often the data is expected to be updated.
- Keep documentation in sync with changes to setup, behavior, or data sources.
