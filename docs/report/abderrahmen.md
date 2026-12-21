# Report: Abderrahmen Ben Nasr (App and CI)

Features 1, 2, 3, 4, 6 and 7: the application, its tests, the Docker image, and the Build, Tests and Docker image stages of the Jenkinsfile. I also built the local CI stack (`ci/`) that the whole team used to run the pipeline.

## 1. The application

A bill splitter in Node.js 22 with no dependencies (built-in `http` and `node:test` only).

| Route | What it does |
|---|---|
| `GET /health` | Answers `OK`. The smoke tests in staging and production check this exact text. |
| `GET /split` | Equal split of a total, with tip (JSON). |
| `POST /bill` | Group bill: items shared by some people, who paid what, tax and tip, and the transfers that settle it (JSON). |
| `GET /` | The web page that calls `/bill` while you type. |

Money is kept in integer cents. Leftover cents go to the largest remainders, so the shares always add up to the total exactly.

![The app in production (port 8082), build 1.0.8](screenshots/fig1-app-production.png)

*The app on production (http://localhost:8082) after build 1.0.8. `screenshots/app-staging.png` shows the same page on staging (port 8081).*

## 2. Tests

23 tests, run with `npm test`:

- **Unit** (`test/unit/`): equal split, remainders, tip, a 1,000-person group, cent allocation, shared items, tax and tip shares, settle-up balances, and validation errors.
- **HTTP** (`test/http/`): the server is started on a free port, then `/health`, `/split`, `/bill`, `/` and the errors (invalid JSON, invalid group, body over 100 KB, unknown route) are checked.

## 3. My pipeline stages

| Stage | Agent label | What it does |
|---|---|---|
| Build | `linux` | `node --check` on the sources, `archiveArtifacts` with fingerprint, `stash` of the app |
| Tests | `linux` | Unit and HTTP tests **in parallel**, JUnit XML reports with `junit`, reports archived |
| Docker image | `docker` | `docker build`, tag `1.0.<build number>`, **only when the build is green** |

**Yellow build (feature 4):** the test commands end with `|| true`, so a failing test does not stop the stage. `junit` sees the failures and marks the build UNSTABLE (yellow). Every stage after the tests has `when { currentBuild.currentResult == 'SUCCESS' }`, so a yellow build makes no image and deploys nothing.

## 4. Results on the local stack

| Build | Parameters | Result |
|---|---|---|
| 1.0.2 | defaults, no Docker Hub token | Red at Push; FAILED email in Mailpit |
| 1.0.5 | `PUSH_IMAGE=false` | Green: 23/23 tests, staging smoke test OK, SUCCESS email |
| 1.0.6 | `PUSH_IMAGE=false`, `DEPLOY_ENV=production` | Approved; production on 8082 answers OK |
| 1.0.7 | one failing test added on purpose | Yellow: image, push and deploy skipped |
| 1.0.8 | `main` after PRs #14 and #15, production | Green: 23/23, staging and production smoke tests OK, SUCCESS email |

Console logs show "Running on linux-agent" for Build and the tests, and "Running on docker-agent" for the image and deploy stages.

## 5. Three problems and how I solved them

1. **Setting up Jenkins by hand blocked the whole team.** Nobody could run the pipeline until agents, secrets, credentials, SMTP and the job were clicked together in Jenkins. I wrote `ci/docker-compose.yml`, which configures Jenkins by code (Configuration as Code and Job DSL). The controller writes each agent's secret to a shared volume at startup, so the agents connect on their own. One command starts Jenkins, both agents and Mailpit.

2. **The staging smoke test could never pass.** It called `curl localhost:8081`, but the docker agent runs in a container, where `localhost` is the container and not the host that publishes port 8081. I found it on the first real run and changed it to `host.docker.internal:8081`. Mohamed Ali then made it retry for 20 s in PR #15.

3. **Staging builds waited for "Deploy to production?".** In a declarative pipeline, the `input` of a stage runs before its `when`. So the Approval stage asked even when `DEPLOY_ENV=staging`. Adding `beforeInput true` to the `when` makes Jenkins check the condition first.

Smaller ones: Git refused the repo mounted into the containers ("dubious ownership"), which I fixed with a mounted `/etc/gitconfig`. On Docker Desktop for Windows, `localhost` sometimes resets where `127.0.0.1` works.

## 6. In the demo (2 minutes)

1. Show the app at `/`: add a person and an item, and the result updates.
2. In Jenkins, run **Build with Parameters** and follow the stage view: Build, the two test branches side by side, then the image.
3. Open the JUnit report (23 tests) and the archived artifacts with fingerprints.
4. Explain the yellow rule using build 1.0.7: a failing test means no image and no deploy.
