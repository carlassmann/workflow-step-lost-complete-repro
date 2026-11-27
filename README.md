# workflow step stalls when workpool #280 dead-letters its lost `complete`

Workflow 0.5.0 on workpool PR #280 (527f567). One mutation step's scheduled `complete` throws (injected, `scripts/inject-fault.mjs`).

```sh
./scripts/setup.sh   # builds workpool at 527f567, installs
npm run repro        # local backend, ~9 min
```

Result (`logs/run-pr280.log`): at t+5min recovery dead-letters the step and frees its slot, but the step's `onComplete` never runs, so the workflow stays `inProgress` on step 1 and step 2 never starts. `npx convex run --component workflow/workpool deadLetter:retry '{"id":"<id>"}'` then runs step 2 and the workflow succeeds.

Related: https://github.com/convex/workpool/issues/276
