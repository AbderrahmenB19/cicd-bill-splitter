# Monitoring (Sprint 2)

Owner: Bouthayna. Prometheus collects Jenkins metrics every 15 seconds; Grafana shows them.

| Service | Address | What |
|---|---|---|
| Prometheus | <http://localhost:9090> | Reads `host.docker.internal:8080/prometheus/` (Jenkins) |
| Grafana | <http://localhost:3000> | Data source `Prometheus` at `http://prometheus:9090`, added automatically |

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

The Grafana dashboard (3 panels) comes in Sprint 3.

## Stop

```sh
docker compose down        # keeps the data
docker compose down -v     # also deletes the stored metrics and Grafana settings
```
