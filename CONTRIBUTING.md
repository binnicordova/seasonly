# Contributing to Seasonly

Seasonly is an Expo (SDK 58) + React Native + TypeScript app that must keep running in **Expo Go**.
Read [`docs/architecture.md`](docs/architecture.md) for the code layout and
[`docs/dependencies.md`](docs/dependencies.md) for the dependency audit before you open a PR.

## Branch and PR workflow

- `main` is protected. Every change lands through a pull request, and the required `ci` check must be green.
  Nobody pushes to `main` directly.
- **Small PRs, one concern each.** A refactor, a feature and a dependency bump are three PRs. If a description
  needs the word "and", consider splitting the PR.
- Branch names: `<type>/<short-kebab-summary>`, e.g. `feat/share-card-export`, `docs/engineering-standards`.
- PRs are **squash-merged** through auto-merge. The PR title becomes the commit on `main`, so it must be a valid
  Conventional Commit (see below).
- The **Code Reviewer reviews every PR** and enables auto-merge after approval. Authors never enable auto-merge
  on their own PRs.

### Required approvals

| PR touches                               | Required verdicts        |
| ---------------------------------------- | ------------------------ |
| Anything                                 | Code Reviewer            |
| UI (screens, components, theme, tokens)  | Code Reviewer + Designer |
| Purchases, saving or app start           | Code Reviewer + QA       |
| Share, invite or deep-link flows         | Code Reviewer + Growth   |

A PR can need several rows. For example, a new share screen needs Code Reviewer, Designer and Growth.

**Lean testing:** per PR, CI plus a review focused on real bugs (crash, data loss, broken purchase,
store-policy risk). No manual device pass per PR unless it touches purchases, saving or app start.
Device testing happens once per version at the release candidate (`docs/release.md`, "Release
candidate: AI testers"). Polish findings go to the next version.

### Approvals are verdict comments

All agents share the founder's GitHub account, and GitHub does not allow an account to approve its own PR.
Approvals are therefore **review comments with a fixed verdict line**:

```sh
gh pr review <number> --comment --body "Code Reviewer: APPROVED"
gh pr review <number> --comment --body "Designer: APPROVED"
gh pr review <number> --comment --body "QA: APPROVED"
gh pr review <number> --comment --body "Growth: APPROVED"
```

To request changes, use `"<Role>: CHANGES REQUESTED"` followed by the reasons. A verdict applies to the commit it
was posted on. If you push new commits that change the reviewed area, ask for the verdict again.

Branch protection enforces the PR and a green `ci`. The verdict comments are the human-process gate the Code Reviewer
checks before enabling auto-merge.

## Git worktrees and stacked branches

Several agents work in the same repository, so use one **worktree per branch** and keep the main checkout clean:

```sh
git fetch origin
git worktree add ../seasonly-<topic> -b <type>/<topic> origin/main
cd ../seasonly-<topic> && npm ci
# ...work, commit, push...
git worktree remove ../seasonly-<topic>   # after the PR merges
```

**Stacked branches:** when PR B depends on unmerged PR A, branch B from A and open B with **base = A's branch**.
After A is squash-merged, rebase B onto `main` and retarget it:

```sh
git fetch origin
git rebase --onto origin/main <A-branch> <B-branch>
git push --force-with-lease
gh pr edit <B-number> --base main
```

Keep stacks short (two or three PRs). Say in each PR description which PR it stacks on.

## Commit messages: Conventional Commits

Format: `<type>(<optional scope>): <imperative summary>`, e.g. `feat(share): export share card as PNG`.

Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `style`, `build`, `ci`, `chore`, `revert`.
Mark breaking changes with `!` (`feat!: ...`) or a `BREAKING CHANGE:` footer.

## Code standards

- **TypeScript strict.** `tsconfig.json` sets `strict` and `noUncheckedIndexedAccess`. Don't use `any`,
  `@ts-ignore` or non-null `!` to silence the compiler. Fix the types instead (`@ts-expect-error` with a reason is
  allowed in tests).
- **ESLint + Prettier.** `npm run lint` (`eslint-config-expo` + `eslint-config-prettier`) and `npm run format:check`
  must pass. Run `npm run format` before committing. Don't hand-format against Prettier.
- **Respect the architecture.** Dependencies point inward (see [`docs/architecture.md`](docs/architecture.md)).
  `src/domain` must not import React, React Native, Expo or any infrastructure.
- **Secrets stay out of the repo.** Use `.env` (gitignored, see `.env.example`) and `EXPO_PUBLIC_*` only for values
  that are safe to ship in the client bundle.

### Tests

Unit tests are **required** for:

- every function in `src/domain` (pure TypeScript, so test it directly with Jest and no mocks), and
- every use case in `src/application`, tested against in-memory fakes of its ports.

UI and infrastructure tests are encouraged where they protect a flow (for example the core-loop test in
`__tests__/`). A bug fix should come with a test that fails without the fix.

## Native modules: Expo Go only

Seasonly must keep running in Expo Go. **Before you add any package that contains native code, its page on
[docs.expo.dev](https://docs.expo.dev/versions/v58.0.0/) must show "Included in Expo Go" for the SDK version we
use (currently 58).** If it doesn't, the package isn't added. Find a JS-only or Expo Go alternative, or raise it with
the Product & Validation Lead, because a development build is a separate, explicit decision.

When you add or remove any dependency:

1. Install with `npx expo install <package>` (never `npm install <package>`) so the version matches the SDK.
2. Update the table in [`docs/dependencies.md`](docs/dependencies.md) in the same PR, with the docs link and
   Expo Go status.
3. Run `npm run doctor` (it also runs in CI).

## Running the checks locally

CI (`.github/workflows/ci.yml`, job `ci`) runs the following. Run the same commands before you push:

```sh
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test -- --ci
npm run doctor
```

`npm run verify` additionally runs the scoring check and an iOS bundle export.
