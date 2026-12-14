# Monitoring

Owner: Bouthayna. Prometheus collects Jenkins metrics every 15 seconds; Grafana shows them.

| Service | Address | What |
|---|---|---|
| Prometheus | <http://localhost:9090> | Reads `host.docker.internal:8080/prometheus/` (Jenkins) |
| Grafana | <http://localhost:3000> | Data source `Prometheus` at `http://prometheus:9090` and the **Jenkins CI** dashboard, added automatically |

Needs the **Prometheus metrics** plugin in Jenkins (see `docs/setup/controller.md`).

## Start

```sh
cd monitoring
docker compose up -d
```

## Check

1. Open <http://localhost:9090/targets>: the `jenkins` target is **UP**.
2. In Prometheus, run the query `default_jenkins_executors_available`: it returns a value.
3. Open <http://localhost:3000> and sign in with `admin` / `admin` (Grafana asks for a new password).
4. **Connections > Data sources:** `Prometheus` is there. **Save & test** shows a green message.

## Dashboard

Open <http://localhost:3000/d/jenkins-ci/jenkins-ci> (or **Dashboards > Jenkins > Jenkins CI**). It shows the last hour and refreshes every 30 seconds.

| Panel | What it shows | Metric (Jenkins Prometheus plugin) |
|---|---|---|
| Builds by result | Green, yellow and red builds of `cicd-bill-splitter` | `default_jenkins_builds_{success,unstable,failed}_build_count_total` |
| Build duration | Time of the last build (one step per build) and the average | `default_jenkins_builds_last_build_duration_milliseconds`, `default_jenkins_builds_duration_milliseconds_summary` |
| Executors: busy vs total | Executors in use on `linux-agent` and `docker-agent`, out of 4 | `default_jenkins_executors_{busy,defined}` |

- The dashboard is a file: `grafana/provisioning/dashboards/jenkins-ci.json`. Grafana loads it at start and you can't save changes from the UI. To change it, edit the file and run `docker compose restart grafana`.
- Jenkins refreshes `/prometheus/` every 15 seconds (`ci/jenkins/casc.yaml`). The default is 120 seconds, which misses short builds.
- The build counts are kept in Jenkins memory: they go back to 0 when Jenkins restarts.
- Panels are empty until the job has run once: Jenkins only creates the job metrics after a build.

## Stop

```sh
docker compose down        # keeps the data
docker compose down -v     # also deletes the stored metrics and Grafana settings
```
