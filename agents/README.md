# Jenkins agents (Sprint 2)

Owner: Bouthayna. Two agents in Docker containers, both built from `agents/Dockerfile`:

| Agent | Labels | Runs | Extra |
|---|---|---|---|
| `linux-agent` | `linux` | Build, Unit tests, HTTP tests | Node.js 22 |
| `docker-agent` | `linux docker` | Docker image, Push, Staging, Production | Node.js 22, Docker CLI, host Docker socket |

Stages ask for a **label**, never for an agent name. The controller runs no builds (0 executors, see `docs/setup/controller.md`).

## 1. Create the two nodes in Jenkins

For each agent, go to **Manage Jenkins > Nodes > New Node**:

| Field | `linux-agent` | `docker-agent` |
|---|---|---|
| Type | Permanent Agent | Permanent Agent |
| Number of executors | 2 | 2 |
| Remote root directory | `/home/jenkins/agent` | `/home/jenkins/agent` |
| Labels | `linux` | `linux docker` |
| Usage | Use this node as much as possible | Use this node as much as possible |
| Launch method | Launch agent by connecting it to the controller | Launch agent by connecting it to the controller |
| Use WebSocket | checked | checked |

After **Save**, open the node: Jenkins shows the command to connect, with the agent's **secret**.

## 2. Start the agents

```sh
cd agents
cp .env.example .env      # then paste the two secrets into .env
docker compose up -d --build
```

On Linux, set `DOCKER_GID` in `.env` to the result of `stat -c %g /var/run/docker.sock`, so the `docker-agent` can use the Docker socket. On Docker Desktop, keep `0`.

## 3. Check

- **Manage Jenkins > Nodes:** `linux-agent` and `docker-agent` are online, with no red cross.
- `docker logs linux-agent` ends with `Connected`.
- `docker exec docker-agent docker version` shows the host's Docker server.
- A build's console log shows `Running on linux-agent` or `Running on docker-agent`.

## Stop

```sh
docker compose down
```
