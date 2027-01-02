# Changelog

All notable changes to this project are documented here, in the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
format. This project follows [Semantic Versioning](https://semver.org/).

## [0.6.1] - 2027-01-02

### Changed

- Bump the development dependency `js-yaml` to 4.3.3, which closes a security advisory. Nothing that eng installs changes.

## [0.6.0] - 2027-01-02

### Changed

- `eng` asks before it updates eng, ship and idea. It says which have an update and installs only after `y` or `yes`.
  Before, it installed them without asking. `eng update` and `eng setup` still install straight away.

## [0.5.1] - 2027-01-02

### Changed

- Bump the development dependency `typescript` to 7.1.2. `dist/` is rebuilt with it: only the quote style of import
  paths changes.

## [0.5.0] - 2027-01-01

### Changed

- Standards, by owner decision: COMMON-10 requires Oxlint in place of ESLint in every repo, because typescript-eslint
  does not support TypeScript 7. COMMON-38 and UI-04 name Oxlint, and UI-04 asks for Oxlint's `jsx-a11y` plugin. The
  pairflix exception to COMMON-10 is closed.
- The shared logging skill names Oxlint and `// oxlint-disable-next-line no-console -- <reason>`.
- eng itself lints with Oxlint, with the same rules as before.

## [0.4.6] - 2026-12-31

### Changed

- Bump the development dependency `minimatch` to 11.0.31.

## [0.4.5] - 2026-12-29

### Changed

- Standards, by owner decision: VPS-12 to VPS-14 allow standalone Compose files per environment, COMMON-31 allows tracked
  env files that hold only public values, and COMMON-19, CF-18 and SITE-17 ask for shipper pinned to a commit SHA.

## [0.4.4] - 2026-12-29

### Changed

- Standards: the "Current gaps" tables match the Consistency sweep of 2026-12-29.

## [0.4.3] - 2026-12-27

### Fixed

- `eng ops` writes, production included, no longer refuse with "no terminal" when stdout goes to a file or to `jq`:
  eng now asks, on stderr. It still refuses when stdin or stderr is not a terminal.
- `eng ops ... --json-output` no longer puts a write's preview on stdout, which now holds only the result.

## [0.4.2] - 2026-12-26

### Fixed

- When several PRs merge close together, each version gets its tag and GitHub Release. GitHub could cancel the CI or
  Release run of one in the middle, which left that version unreleased.

## [0.4.1] - 2026-12-26

### Fixed

- `eng ops` without a terminal now fails with a message that names `--yes` instead of waiting for input. Production is
  still never skipped with `--yes`.

## [0.4.0] - 2026-12-25

### Added

- `eng claude` also installs the `public-claims-check` skill, which checks public copy for claims that need evidence,
  softening or cutting.

## [0.3.2] - 2026-12-25

### Changed

- The shared Claude instructions no longer say that adopt-dont-shop uses release-please. Pull request titles set its version.

## [0.3.1] - 2026-12-25

### Changed

- CI fails a pull request that does not raise the version.
- The shared Claude instructions leave the version alone in repos where a tool sets it, and say that a repo's own
  `CLAUDE.md` wins.

## [0.3.0] - 2026-12-25

### Added

- `eng claude` installs the instructions and skills every ideaSquared Claude Code shares. `eng setup` runs it,
  `eng update` keeps them current, and `eng doctor` warns when they are missing or out of date.

## [0.2.0] - 2026-12-25

### Added

- render-queue, social-publisher and social-generator, with its Python requirements.
- agent-idea in the menu, for logs and runs.
- `eng doctor` finds stale global copies of `ship`, `idea` and `eng`.

### Changed

- Every PR bumps the version, and merging it publishes a release.

### Fixed

- Colour is off for pipes and `NO_COLOR`.
- A half-made `.venv` is repaired, and Python packages are skipped when `python3` has no venv module.
- The installers put the pnpm global bin first on PATH and remove stale pnpm 10 shims.

## [0.1.0] - 2026-11-22

### Added

- The `eng` CLI: the themed app, `setup`, `update`, `doctor`, `theme`, `shell` and `ops`.
- `eng --version`.
- `install.sh` and `install.ps1`, which install Node 24, pnpm, git and the GitHub CLI.
