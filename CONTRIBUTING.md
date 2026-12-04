# Contributing to stick-maker

stick-maker (Octopush Stick Lab) is a parametric underwater hockey stick designer built in the open.
Anyone can help: players, referees, coaches, people who make or print their own sticks, web
developers, and people running coding agents. You do not need permission to start. Read this page,
pick something, and say on the issue that you are on it.

## Ways to help

- **Tell us what real sticks are like.** Players and stick makers know things no code review will
  catch: how deep a useful hook is, where the thumb sits, which bevel flicks well. Open an issue with
  the "Stick feel" template. Measurements of real sticks are very welcome.
- **Print a stick and report back.** Say what printer, material, infill and orientation you used,
  how it played, and whether it sank.
- **Comment on proposals.** Bigger changes start as an issue labelled `proposal`
  ([GOVERNANCE.md](GOVERNANCE.md)).
- **Fix a bug or build a feature.** Issues labelled `good first issue` are scoped to be done without
  knowing the whole codebase. `help wanted` issues are bigger.
- **Improve the docs.** If something here was hard to follow, a PR that fixes it is welcome.

## Getting set up

You need a browser, Node.js 20 or newer (for the tests) and Python 3 (for the hygiene check and a
local server). There is no build step and no package install.

1. Fork the repository and clone your fork.
2. Run `python3 -m http.server 8000` in the repository and open http://localhost:8000. The page
   loads its code as JavaScript modules, so it needs a server; opening the file directly will not work.
3. Run the tests with `node --test`.

## Finding your way around

- [README.md](README.md): what the designer does and how to run it.
- [CLAUDE.md](CLAUDE.md): architecture notes for the code. Despite the name it is for everyone.
- [ROADMAP.md](ROADMAP.md): where the project is going.
- `src/model/`: the parameters, rule limits, geometry, rules, weight and export. Pure JavaScript
  with no DOM. `src/stick.js` re-exports it.
- `src/app/`: the controls, the three.js preview, the scorecard, file saving and the styles.
- `index.html`: the page markup.
- `tests/`: Node tests for the model.

## Working on an issue

1. **Check it is not already done.** Read the issue's comments, search open and closed PRs for its
   number, and look at recent commits in the files involved.
2. **Claim it.** Comment `Working on this.` on the issue before you start. A claim lasts 24 hours,
   or for as long as you show progress (a draft PR, pushed commits, an update). If someone else has
   a live claim, pick another issue or ask them on the issue. If you stop, say so.
3. **Keep the change small.** One issue per PR, and nothing the fix does not need. Found another
   bug? Open an issue for it.
4. **Keep it dependency-free.** The app is one page plus one module, loaded straight from a static
   host. A new library, CDN or build step needs a proposal first.
5. **Test it.**
   - `node --test` and `python3 Scripts/check_repo.py` (CI runs both).
   - Open the page and try the change at desktop and phone widths, in light and dark mode.
   - For geometry or export changes, load the STL in a slicer, and print it if you can.
6. **Open the PR** against the default branch and fill in the template. Say what you ran and what
   you did not. Screenshots of the preview or the slicer help reviewers; put them in the PR
   description, not in the repository.

A maintainer reviews and merges. Please answer review comments within a few days. If a PR waits on
you for two weeks, a maintainer may close it; you can always reopen it.

## Using coding agents

AI-assisted contributions are welcome. The project was largely written with coding agents.

- **Agents follow [AGENTS.md](AGENTS.md).** Point your agent at it. `CLAUDE.md` imports it for
  Claude Code; Codex, Cursor, Copilot and Gemini read `AGENTS.md` directly.
- **You are responsible for what your agent opens.** Read the diff before you submit it, answer the
  review comments yourself, and do not open PRs in bulk.
- **Say what was not verified.** Most agents cannot print a stick or always open a browser. A PR that
  says "not printed" is fine; a PR that implies it was tested when it was not gets closed.
- **One claim, one PR.** Agents working through a backlog must check for claims and duplicates right
  before each issue, not once for the whole list.

## Rules of play

The rules checks model the CMAS International Rules for Underwater Hockey. Changing what the app
calls tournament legal is a proposal ([GOVERNANCE.md](GOVERNANCE.md)). Quote the rule number and
describe it in your own words.

## Assets, licences and provenance

- Everything you contribute is licensed under the project's licence (see [README](README.md#license)).
  By opening a PR you confirm you have the right to do that.
- Every asset must be your own work or under an open licence, taken from its original source, with
  the source, version and licence recorded in [NOTICE](NOTICE) in the same PR.
- Do not copy a commercial stick's shape, name or branding. Presets describe generic stick styles.
  Publish measurements as data, and design your own shapes.

## Secrets

Never commit passwords, API keys or personal data. If you find a secret in the repository, or a
security problem in the page, report it privately as described in [SECURITY.md](SECURITY.md).

## Code of conduct

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
