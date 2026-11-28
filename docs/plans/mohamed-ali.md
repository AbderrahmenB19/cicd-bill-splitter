# Plan: Mohamed Ali (Delivery)

**Features owned:** 5, 8, 9, 10, 11, 12
**Files owned:** Parameters, Push / Staging / Approval / Production stages and `post` email in `Jenkinsfile`
**Branch prefix:** `mohamed/`

## Sprints

Status: `Not started` / `In progress` / `Done` / `Blocked`. Update your own status in a pull request.

| Sprint | Task | Status |
|---|---|---|
| 1 | Create the Docker Hub repository and a Read & Write token | Not started |
| 1 | Store the token in Jenkins as credential `dockerhub-creds`; replace `CHANGE_ME` in the Jenkinsfile | Not started |
| 1 | Set up Mailpit and the SMTP server in Jenkins (for feature 11) | Not started |
| 2 | Push stage with `withCredentials` (feature 8): one tag per build on Docker Hub | Not started |
| 3 | Staging on port `8081` with smoke test `/health` = `OK` (feature 9) | Not started |
| 3 | Check: a failed smoke test turns the build red and stops the run | Not started |
| 4 | Approval `input` step, then production on `8082` only if `DEPLOY_ENV = production` (feature 10) | Not started |
| 4 | Email on success and failure with the version in the subject (feature 11) | Not started |
| 4 | `cleanWs()` in every stage that has an agent (feature 12) | Not started |
| 5 | Explain Abderrahmen's stages in the demo; write your report section | Not started |

## Dependencies

- **Needs from Abderrahmen:** a working Docker image (Sprint 2) before the Push stage can run.
- **Needs from Bouthayna:** agents online with label `docker` (Sprint 3) before Staging and Production can run.
- **Gives to Bouthayna:** the Push / Staging / Production stages, so the Grafana dashboard has real runs to show.
- **Works in parallel:** Sprint 1 (Docker Hub, credentials, Mailpit) needs nothing from the others. Write the Staging and Production stages in Sprint 2 while Abderrahmen finishes the tests.

## Interfaces you must keep

- Image name and tag: `${DOCKER_REPO}:1.0.<build number>`, never `latest`.
- Staging `8081`, production `8082`, both mapping the container's `8080`.
- Smoke test uses `/health` and checks the exact answer `OK`.
