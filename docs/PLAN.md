# Team plan: CI/CD with Jenkins and Docker

Team of three: Abderrahmen Ben Nasr, Mohamed Ali, Bouthayna.

The course PDF is written for pairs, and it grades each student on a stage written by the partner. With three people, each member owns one area below and reviews the others' pull requests. Every member must have commits in the app, tests or Jenkinsfile, and must explain one stage written by someone else during the demo.

## Split

| Member | Area | Features (from the PDF) | Owns these files |
|---|---|---|---|
| Abderrahmen | App and CI | 1, 2, 3, 4, 6, 7 | `src/`, `test/`, `Dockerfile`, Build / Tests / Docker image stages |
| Mohamed Ali | Delivery | 5, 8, 9, 10, 11, 12 | Parameters, Push / Staging / Approval / Production stages, `post` email |
| Bouthayna | Agents and monitoring | 13, 14 | `agents/`, `monitoring/`, `agent none` and labels in the Jenkinsfile, agent setup |

Shared: the bonus features and the report. Each member writes the report section for their own area.

Branches: `abderrahmen/<topic>`, `mohamed/<topic>`, `bouthayna/<topic>`. One pull request per topic, reviewed by one of the others.

---

## Abderrahmen: app and CI

**Goal:** the app works, its tests pass locally and in Jenkins in parallel, and the image is built only on a green build.

1. Check `npm test` passes locally (11 tests now: 7 unit, 4 HTTP). Done in the starter repo.
   - Verify: `npm test` exits 0.
2. Add a test for `/split` with a large group (for example 1000 people) to check the remainder logic. Branch `abderrahmen/more-tests`.
   - Verify: test passes; `node --test` shows the new case.
3. Make Jenkins run Build, then Unit and HTTP tests in parallel, with `junit` reports. Check that a failing test makes the build yellow (feature 4).
   - Verify: break one test on purpose on a branch, see yellow, revert.
4. Confirm `archiveArtifacts` with fingerprint and the `stash`/`unstash` of `app`.
   - Verify: Jenkins "Artifacts" tab lists the files with fingerprints.
5. Docker image tagged `1.0.<build number>`, never `latest`. Built only after the tests pass.
   - Verify: `docker images` shows the tag after a green build.

**Done when:** the first six stages run green on the agents, and the image is built only when the tests pass.

---

## Mohamed Ali: delivery

**Goal:** the image reaches Docker Hub, staging is checked, and production waits for approval.

1. Create the Docker Hub repository and a Read & Write token. Store it in Jenkins as credential `dockerhub-creds`. Replace `CHANGE_ME` in the Jenkinsfile.
   - Verify: the Tags tab shows one tag per build.
2. Push stage with `withCredentials` (already written, check it works).
   - Verify: push log ends with the digest.
3. Staging on port 8081 with the smoke test `/health` returning exactly `OK`. A failed smoke test turns the build red and stops the run.
   - Verify: stop the app in staging, rerun, build fails.
4. Approval `input` step, then production on port 8082, only when `DEPLOY_ENV = production`. Refusing the approval deploys nothing.
   - Verify: run with `production`, refuse, then approve.
5. Email on success and failure with the version in the subject, via Mailpit (set the SMTP server in Jenkins). Replace `team@example.com`.
   - Verify: the email is in Mailpit at http://localhost:8025.
6. `cleanWs()` in each stage that has an agent (already written; check it).
   - Verify: workspace is empty after each run.

**Done when:** a build with `DEPLOY_ENV=production` deploys to 8082 only after approval, and a failing smoke test stops it before production.

---

## Bouthayna: agents and monitoring

**Goal:** the controller runs no builds, two agents run them, and Prometheus and Grafana show Jenkins.

1. Set the controller to 0 executors (Manage Jenkins > Nodes > Built-In Node).
   - Verify: the built-in node shows 0 executors.
2. Build the agent image `agents/Dockerfile` (includes `docker` CLI) and start `linux-agent` and `docker-agent` with labels `linux` and `linux docker`. Follow Lab 6.
   - Verify: both show online in Manage Jenkins > Nodes; console log shows "Running on linux-agent" and "Running on docker-agent".
3. Monitoring: `monitoring/docker-compose.yml` and `monitoring/prometheus.yml` (Prometheus on 9090, Grafana on 3000). Install the Prometheus metrics plugin in Jenkins.
   - Verify: http://localhost:9090 > Status > Targets shows `jenkins` UP.
4. Grafana dashboard with at least 3 panels: builds by result, build duration, busy executors. Add the Prometheus data source at `http://prometheus:9090`.
   - Verify: 5 builds (one red on purpose) change the panels.
5. Keep the dashboard screenshot and the DORA link for the report.

**Done when:** a build runs on the two agents, and the Grafana dashboard updates after new runs.

---

## Shared

- Bonus features (pick at least two, explain each in the report). Suggestion for the team: Trivy scan (Mohamed Ali), code coverage (Abderrahmen), monitoring of staging and production with an app `/metrics` endpoint (Bouthayna).
- Report (3-5 pages): each member writes their area, plus three problems met and how they were solved.
- Demo: each member explains a stage written by another member.

## Open points

- The course grades pairs. The team of three needs the teacher's OK for the split.
- The course says the repository must be **public** for the LMS. This repository was created **private** as requested.
