# Plan: Abderrahmen Ben Nasr (App and CI)

**Features owned:** 1, 2, 3, 4, 6, 7
**Files owned:** `src/`, `test/`, `Dockerfile`, Build / Tests / Docker image stages of `Jenkinsfile`
**Branch prefix:** `abderrahmen/`

## Sprints

Status: `Not started` / `In progress` / `Done` / `Blocked`. Update your own status in a pull request.

| Sprint | Task | Status |
|---|---|---|
| 1 | App runs locally: `npm start`, `/health` returns `OK`, `/split` works | Done |
| 1 | Starter unit and HTTP tests pass: `npm test` | Done |
| 2 | Add a large-group test for `/split` (remainder logic) | Done (PR #3) |
| 2 | `docker build` and `docker run` work by hand; `/health` answers in the container | Done (checked on port 8080) |
| 2 | Add a simple HTML form at `/` (total, people, tip fields) that calls `/split` and shows the shares; no framework, no new dependencies | Done (PRs #3, #5) |
| 2 | Add a test for `/` (returns HTML with the form) | Done (PR #3) |
| 3 | Jenkins runs Build, then Unit and HTTP tests in parallel, with `junit` reports | Done (PR #11, run on the local stack of PR #13: 23/23) |
| 3 | A failing test turns the build yellow (feature 4) | Done (UNSTABLE, image and deploy skipped) |
| 3 | `archiveArtifacts` with fingerprint, and `stash` / `unstash` of `app` | Done (PR #11) |
| 3 | Docker image tagged `1.0.<build number>`, built only after tests pass (feature 7) | Done (PR #11) |
| 4 | Review Mohamed Ali's Push, Staging and Production stages | Done (ran them; fixed smoke test address and approval in PR #13; PR #15 checked on build 1.0.8) |
| 5 | Take screenshots of the app page in the browser, in staging and production, for the report and demo | Done (`docs/report/screenshots/`) |
| 5 | Explain your stages in the demo; write your report section | Report written (`docs/report/abderrahmen.md`); demo to rehearse |

## Dependencies

- **Needs from Bouthayna:** agents online (labels `linux` and `docker`) before Sprint 3 runs in Jenkins. You can write the Jenkinsfile before they are ready.
- **Gives to Mohamed Ali:** a Docker image that builds and runs on `8080` in the container (Sprint 2). Mohamed can't push or deploy without it.
- **Gives to Bouthayna:** a green pipeline with builds (Sprint 3), so Grafana has data to show.
- **Works in parallel:** Sprints 1 and 2 need nothing from the others. Start the Jenkinsfile Build stage in Sprint 2 while Bouthayna sets up the agents.

## Interfaces you must keep

- Health route `/health` returns exactly `OK` (the smoke test checks this).
- `/` serves the HTML form; `/split` stays JSON so the smoke test and API users are unaffected.
- Container listens on port `8080` (staging maps it to `8081`, production to `8082`).
- Agent labels: `linux` for build and tests, `docker` for image, push and deploy.
