# eng

One command to set up an ideaSquared developer machine, and one to keep it up to date.

## New here? Start with this

macOS, Linux or WSL (bash or zsh):

```bash
curl -fsSL https://raw.githubusercontent.com/ideaSquared/eng/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ideaSquared/eng/main/install.ps1 | iex
```

The installer:

1. installs Node 24, pnpm, git and the GitHub CLI if they are missing (fnm or Homebrew or apt on macOS and Linux,
   winget on Windows);
2. installs the `eng` CLI;
3. runs `eng setup`, which:
   - signs you in to GitHub in your browser (`gh auth login`) and lets git use that sign-in;
   - tells you to create an `ENG_OPS_TOKEN` if you have not (see [Set up eng ops](#set-up-eng-ops-once));
   - installs the `ship` (deploys) and `idea` (sanitised logs) CLIs;
   - clones every ideaSquared repo you have access to into `~/ideasquared` and installs each one's dependencies
     (`pnpm install`, or for a Python repo such as social-generator, its `requirements.txt` into a `.venv` in the repo);
   - finishes with `eng doctor`.

Open a new terminal afterwards so the PATH changes apply everywhere.

To use `eng ops`, also do [Set up eng ops](#set-up-eng-ops-once) once.

Before you start, ask for:

- membership of the ideaSquared GitHub organisation, with write access to the repos you will work on (`idea` and
  `ship` check it);
- the Discord server, where each product's `<project>-github` channel shows its deploys and alerts.

To install or reinstall only the CLI (Node 24 and pnpm 10 are needed):

```bash
pnpm add -g github:ideaSquared/eng          # or github:ideaSquared/eng#vX.Y.Z for a release
eng --version
```

## The eng app

Run `eng` on its own to open a themed menu over everything: what is live in every product (`ship status`), deploys,
sanitised logs and failed runs (`idea`), and setup, update, doctor and the terminal theme. Arrow keys or 1-9 to pick,
esc to go back, q to quit, `/` to search. Each choice runs the real command in your terminal, then brings you back to the menu.

Press `/` to search: a line opens at the bottom, and typing filters every action in the menu by its path, for example
`Deploy › ads`, `Logs › creatrgrid`, `Ops › creatrgrid` or `Doctor`. A match needs every word you typed (any case). The
top 8 are shown live; up/down moves, enter runs the selected one, esc closes the search. While the search is open every
key (q and the digits too) goes to the search text; with it closed, 1-9 and q work as before.

### Staging or production, fixed per session

`eng` and `eng shell` start in **staging**, with no question. To work in production, start the session that way:

```bash
eng --production             # or: eng shell --production, or --env production
```

That shows a full-width red PRODUCTION warning and asks you to type `production`; anything else exits without doing
anything. `--env staging` is the default spelled out; no other `--env` value is accepted.

The environment is fixed for the whole session: there is no switching, so a stray command cannot hit the wrong one.
Deploy and Redeploy in the menu go product, then straight to `ship deploy <product> <session env>`; Logs runs
`idea logs <project> --env <session env>`. The menu border, title and a PRODUCTION (or staging) badge show where you
are, and the production colours are red. `eng` exports `ENG_ENV=staging|production` so ship, idea and `eng ops`
inherit it. ship still asks you to type the product name for a production deploy; eng never adds `--yes`.
Logs and runs list ads, agent-idea, creatrgrid, ideasquared-bot and pairflix; agent-idea has production logs only, so in staging `idea` returns no logs for it.

## The terminal skin

`eng theme` (setup offers it too) installs the ideaSquared look:

- **Windows Terminal:** an `ideaSquared` profile and colour scheme, added as a fragment, so your own settings are never
  edited. The profile opens straight into the eng app.
- **The prompt:** a themed [Starship](https://starship.rs) prompt showing the folder, branch, git status and Node version.
  It asks first, installs Starship if needed (winget or Homebrew), and adds two lines to your shell profile
  (PowerShell, bash or zsh). If you already use Starship, it asks before replacing your prompt.
- **cmd.exe:** cmd has no prompt hook, so `eng theme` installs [Clink](https://chrisant996.github.io/clink/) (winget),
  turns it on for cmd (`clink autorun install`, per user, no admin) and adds `ideasquared-starship.lua` to
  `%LOCALAPPDATA%\clink` to start the same prompt.

The palette lives in `src/theme.ts`.

## Claude Code

`eng setup` and `eng update` give everyone's Claude Code the same instructions and skills (`eng claude` does only that):

- [`claude/ideasquared.md`](claude/ideasquared.md) is copied to `~/.claude/rules/ideasquared.md`, which Claude Code loads in every
  project. Your own `~/.claude/CLAUDE.md` is never changed.
- The shared skills (now `logging` and `public-claims-check`) are copied to `~/.claude/skills`. If you have your own skill with that name, yours is kept.
- eng overwrites its copies on every update, so change them by PR here.
- `CLAUDE_CONFIG_DIR` is used instead of `~/.claude` when it is set. Claude Code in the cloud does not read these files.

## Commands

```bash
eng [--production]           # open the eng app (staging unless --production; fixed for the session)
eng setup [--dir <folder>]   # sign in, install ship and idea, clone and install every repo
eng update                   # update ship, idea and eng; pull every clean repo on its default branch
eng doctor                   # check what is missing or out of date
eng --version                # print the installed version
eng theme                    # install the ideaSquared terminal skin and prompt
eng claude                   # install the shared Claude Code instructions and skills
eng shell [--production]     # a prompt for short commands: deploy, logs, runs, ops
eng ops                      # list the products eng can run ops commands for, and their environments
eng ops <product>            # list a product's ops commands (a numbered picker in a terminal)
eng ops <product> <group> <name> [args...] [--env staging|production] [--yes] [--json-output]
eng ops find <words...>      # search every product's commands
```

- Repos live in `~/ideasquared`. `eng setup --dir <folder>` uses another folder and remembers it
  (in `~/.config/eng/config.json`); `ENG_DIR` overrides both.
- `eng update` only pulls a repo that is on its default branch with no uncommitted changes. Anything else is
  skipped and listed, so it never touches work in progress.
- Docker is optional: only adopt-dont-shop needs it, so `eng doctor` warns rather than fails without it.
- Python 3.10 or later and ffmpeg are optional: only social-generator needs them, so `eng doctor` warns without them.
  eng does not install them. With Python present, `eng setup` and `eng update` install social-generator's
  `requirements.txt` into `.venv` inside the repo, so run its tools with that Python: `.venv/bin/python render.py ...`
  (Windows: `.venv\Scripts\python render.py ...`). Without Python, or without its venv module (Debian and Ubuntu
  need `sudo apt install python3-venv`), the packages are skipped and listed.
- `eng doctor` also shows, for each product, whether you can use its `eng ops`: gh needs `read:org`, and you need to
  be in the product's GitHub team. A missing team is a warning with the link to ask for access, not a failure.
- `eng doctor` shows each of ship, idea and eng with its version, and fails when a name is found in more than one PATH
  folder or the first match is not in `pnpm bin -g`. pnpm 11 moved global bins to `PNPM_HOME/bin`, so shims left in
  `PNPM_HOME` by pnpm 10 shadow a fresh install. Fix it with `pnpm setup` (pnpm 11.15.1 or later), or delete the old
  `ship`, `idea` and `eng` shims in `PNPM_HOME`. `eng update` records an install only after this check passes. The
  installers remove those old shims for you (only those three names, only files that are pnpm shims).
- Every time you run `eng`, it first checks GitHub (a quick `git ls-remote`). If eng, ship or idea has an update, it
  says which and asks. Only `y` or `yes` installs; any other answer carries on with the versions you have, and eng asks
  again the next time you start it. Offline, it skips the check. `ENG_NO_UPDATE=1` turns it off.
- Run `eng update` whenever you start work after a break, to pull your repos too. It is safe to run any time.

## The shell

`eng shell` (or Shell in the menu) opens a prompt that shows the session's environment, e.g. `◆ staging › `
(red in production), so you type short commands without the tool prefix:

| You type                         | It runs                                                                                             |
| -------------------------------- | --------------------------------------------------------------------------------------------------- |
| `deploy ads staging`             | `ship deploy ads staging`                                                                           |
| `redeploy ads staging`           | `ship deploy ads staging --redeploy`                                                                |
| `rollback ads [env]`             | `ship rollback ads <env>`                                                                           |
| `status`                         | `ship status`                                                                                       |
| `logs ads`                       | `idea logs ads --env <current env>`                                                                 |
| `runs ads`                       | `idea runs ads --failed`                                                                            |
| `ops <...>`                      | `eng ops <...>` (the rest of the line is passed through)                                            |
| `find <words...>`                | `eng ops find <words...>`                                                                           |
| `doctor`, `update`, `theme`      | the eng command of that name                                                                        |
| `ship <...>`, `idea <...>`       | that tool, exactly as typed (a `ship` line other than `status` must name the session's environment) |
| `env`                            | show the session's environment (it cannot be switched)                                              |
| `help`, `exit` / `quit` / Ctrl-D | list commands, leave                                                                                |
| `help <words...>`                | only the help lines containing every word                                                           |

When a deploy, redeploy, rollback or logs line names no environment, the session's is used. If it names a different
one it is refused with a message, never overridden (`ship ...` and `idea ...` lines too, when they name the other
environment as a word or `--env`). A `ship ...` line that names no environment is refused too, except `ship status`:
with no environment, ship's freeze and unfreeze act on every environment and a deploy can pick production. `env production` says the session is fixed and how to restart
with `--production`. Tab completes commands and product
names, and the up arrow recalls earlier lines. An unknown word runs nothing. The shell never adds `--yes`: a
production deploy still asks you to type the product name.

## Ops

`eng ops` drives any product that exposes the [`@ideasquared/ops`](https://github.com/ideaSquared/agent-idea/tree/main/packages/ops)
contract: creatrgrid and ads (adopt-dont-shop) today, pairflix once it is deployed. It needs a GitHub token of its own,
`ENG_OPS_TOKEN`: set it up once with the steps below. For ads, unlocks and history stay in adopt-dont-shop's `pnpm ops`.

### Set up eng ops (once)

`eng ops` sends a GitHub token to each product's ops server, which asks GitHub whether you are in the product's team.
Your normal `gh` login token can read and write every repo you can, so eng refuses to send it. Instead you give eng a
token that can only read your team memberships:

1. Open https://github.com/settings/tokens/new?scopes=read:org&description=eng%20ops (a **classic** token, not
   fine-grained). Pick an expiry, tick **only** `read:org`, and click **Generate token**. Copy it: GitHub shows it once.
2. If the token list shows **Configure SSO** next to it, click it and authorise `ideaSquared`.
3. Save it in your shell profile, never in a repo or a chat:
   - macOS or Linux: add `export ENG_OPS_TOKEN='<your token>'` to `~/.zshrc` or `~/.bashrc`.
   - Windows (PowerShell): `setx ENG_OPS_TOKEN "<your token>"`.
4. Open a new terminal and run `eng doctor`. Each product shows `✓ ops <product>: in the <team> team`. If it shows
   `! ops token`, follow the fix it prints: usually the token has a scope other than `read:org`.
5. When the token expires, repeat steps 1 to 4.

Access is membership of the product's GitHub team (`creatrgrid`, `pairflix`, `adoptdontshop`). `eng doctor` names the
team to ask for if you are not in it.

```bash
eng ops creatrgrid                              # commands, grouped; in a terminal, pick one and answer its fields
eng ops creatrgrid accounts list                # a read runs and prints (accounts.list works too)
eng ops creatrgrid accounts resync acct_1       # a write previews, asks, then runs
eng ops creatrgrid accounts resync acct_1 --yes --env production --json-output
eng ops find resync                             # which command does that? searches every product at once
```

- It sends a GitHub token (never printed) that a product server replays to GitHub to check your team, so eng refuses
  any token with a scope other than `read:org` (`repo`, `gist`, `user`, `workflow`, `write:*` and so on), or whose
  scopes it cannot read. Create a token with only `read:org` and set `ENG_OPS_TOKEN` to it; without it eng uses
  `gh auth token`, which `gh auth login` gives `repo` scope, so that is refused. Access is membership of the product's
  GitHub team (`creatrgrid`, `pairflix`, `adoptdontshop`). If gh is not signed in, run `gh auth login` or `eng setup`.
- A product URL must be `https://` (plain `http://` only for `localhost` or `127.0.0.1`); eng refuses to send the token
  anywhere else.
- The environment is `ENG_ENV` (`staging` unless the session is production); `--env` overrides it. It is always shown
  in the header line, production in red.
- A write with a preview shows it first. Staging then asks `Run <id> on <product> staging? [y/N]` (`--yes` skips it).
  Production asks you to type the product name, and `--yes` never skips that. A write with no preview says so first.
- `--json-output` prints the raw JSON result on stdout (header, preview and notes go to stderr).
- eng can ask when stdin and stderr are a terminal, so `> result.json` and `| jq` still ask. If stdout is redirected,
  the preview and warning that go with the question move to stderr. With no terminal to ask on (CI, piped input), a
  production write is refused.
- Product URLs are in `src/ops.ts`. Point one anywhere, with no release, via `ENG_OPS_URL_<PRODUCT>_<ENV>`, for
  example `ENG_OPS_URL_PAIRFLIX_STAGING=http://localhost:8787/api/ops`. A product with no URL is listed as not
  deployed yet.
- The Ops item in the eng menu picks a product, then opens the same picker.
- In the picker, type a number or a command id to choose it, or type words to filter the list. The matches keep their
  numbers from the whole list, so a number always means the same command; a single match is shown the same way (type
  its number to pick it). Enter on a filtered list shows the whole list again; enter on the whole list quits.

### Finding a command

`eng ops find <words...>` searches every product that has an ops URL for the current environment and whose team you are in (the session's, or
`--env`; the session lock applies as for any ops command), fetching their catalogs in parallel. A command matches when
every word (any case) appears in its id, group, name, summary, or a field's name or description. Matches are printed
grouped by product (then by id) with the exact line to run, positional and required fields shown as `<name>`:

```
creatrgrid
  accounts.resync  write  Re-import posts
    eng ops creatrgrid accounts resync <accountId>
```

A product that cannot be reached or refuses you prints one muted line and does not stop the others. No match prints one
line and exits 0. creatrgrid has a `lookup id <id>` command (coming in a separate creatrgrid change) that finds any
creator, user, social account or content id, returning ids only, so `eng ops find lookup` will show it once it ships.

## Then

- Each repo's `CLAUDE.md` and README say how to run it.
- `ship status` shows what is live in every product; `idea logs <project>` shows its sanitised logs.
- [`standards/`](standards/README.md) holds the engineering standards every ideaSquared repo follows, one file per repo type.

## Developing eng

```bash
pnpm install
pnpm hooks:install  # once: the commit-msg hook that checks Conventional Commits
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build        # the CLI, into dist/ (committed, so installing from GitHub needs no build)
```

Add a repo or a tool in `src/repos.ts` or `src/checks.ts`.
