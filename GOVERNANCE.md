# How decisions are made

stick-maker is small, so the process is light. It follows the same process as the PoolSnorkeler
underwater hockey game, which is modelled on the RFC process of the ArtCraft / Craft apps projects.

## Roles

| Role        | Who                                         | Can                                                    |
| ----------- | ------------------------------------------- | ------------------------------------------------------ |
| Owner       | @Underwater-Hockey                          | Everything below, plus decide disputes and releases    |
| Maintainer  | Listed in `.github/CODEOWNERS`              | Review, merge, label and close issues and PRs          |
| Contributor | Anyone who opens an issue, comment or PR    | Propose, comment, claim issues, open PRs               |

Maintainers are added by the owner, usually after a run of good reviews and merged PRs.

## Everyday changes

Bug fixes, new parameters, presets, docs and features already on the [roadmap](ROADMAP.md) are
ordinary PRs. They merge with one maintainer's approval (not the author's own) once the checks pass
and the maintainer has tried the change in a browser.

## Proposals

Open an issue with the `proposal` label first for:

- changes to the rules the app checks (CMAS rules, league rule sets, what counts as legal);
- a new export format or a new kind of output;
- a new third-party dependency, CDN, build step or hosting service;
- anything that stores or sends a user's data off their device;
- changes to [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md), this file or the licence.

Write the problem first and the idea second, and say what it affects. A maintainer starts the
comment period by posting its end date on the issue: **3 days**, or **7 days** for changes to this
process or the licence. After that, the proposal is accepted when a maintainer other than the author
approves it and no maintainer objection is left unresolved. An objection gives a reason and says
what would resolve it. The owner can decide an objection, or accept or close a proposal early, and
says why on the issue.

An accepted proposal is not edited to change its meaning. Open a new one that says which one it
replaces.

## Releases

Hosted versions (GitHub Pages or anywhere else) are published by the owner only. No contributor or
agent publishes a hosted build.
