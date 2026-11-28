# Plan: Bouthayna (Agents and Monitoring)

**Features owned:** 13, 14
**Files owned:** `agents/`, `monitoring/`, `agent none` and labels in `Jenkinsfile`, Jenkins node setup
**Branch prefix:** `bouthayna/`

## Sprints

Status: `Not started` / `In progress` / `Done` / `Blocked`. Update your own status in a pull request.

| Sprint | Task | Status |
|---|---|---|
| 1 | Set the controller to 0 executors (Manage Jenkins > Nodes > Built-In Node) | Not started |
| 1 | Install the Prometheus metrics plugin; `/prometheus/` shows metrics | Not started |
| 2 | Build `agents/Dockerfile`; start `linux-agent` (label `linux`) and `docker-agent` (labels `linux docker`) | Not started |
| 2 | Start Prometheus (9090) and Grafana (3000) with `monitoring/docker-compose.yml`; Prometheus target `jenkins` is UP | Not started |
| 3 | Confirm the builds run on both agents (console log shows "Running on linux-agent" and "Running on docker-agent") | Not started |
| 3 | Grafana dashboard with at least 3 panels: builds by result, build duration, busy executors | Not started |
| 4 | Run 5 builds (one red on purpose) and check the panels change; link one panel to a DORA metric | Not started |
| 4 | Collect the screenshots for the report (dashboard, Nodes page) | Not started |
| 5 | Explain Abderrahmen's or Mohamed Ali's stage in the demo; write your report section | Not started |

## Dependencies

- **Needs from others to start Sprints 1 and 2:** nothing. Controller setup, the plugin, agents and Prometheus/Grafana do not need the app, so start them while Abderrahmen writes tests and Mohamed Ali sets up Docker Hub.
- **Needs from Abderrahmen:** a Jenkinsfile with the Build and Tests stages (Sprint 3) to have builds to monitor.
- **Needs from Mohamed Ali:** the Push / Staging / Production stages (Sprint 4) so the dashboard shows the full pipeline.
- **Gives to the team:** agents with labels `linux` and `docker` (Sprint 2). Abderrahmen and Mohamed Ali can't run stages without them.

## Interfaces you must keep

- Agent labels: `linux` (build, tests) and `docker` (image, push, deploy). Ask for labels, never for agent names.
- Prometheus scrapes `host.docker.internal:8080` at `/prometheus/` every 15 seconds.
- Grafana data source URL: `http://prometheus:9090`.
