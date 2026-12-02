# Jenkins controller setup (Sprint 1)

Owner: Bouthayna. Two settings on the Jenkins controller, done in the Jenkins UI. Nothing to build.

## 1. Run no builds on the controller

Builds must run on agents, not on the Jenkins server itself (Lab 6, part 6).

1. Go to **Manage Jenkins > Nodes > Built-In Node > Configure**.
2. Set **Number of executors** to `0`.
3. Click **Save**.

**Check:** on the Nodes page, the built-in node shows no executors.
Until the agents of Sprint 2 are online, new builds wait in the queue. That is expected.

## 2. Expose metrics for Prometheus

1. Go to **Manage Jenkins > Plugins > Available plugins**.
2. Search for **Prometheus metrics**, install it, and restart Jenkins if asked.

**Check:** open <http://localhost:8080/prometheus/>. The page shows plain-text metrics, for example lines starting with `default_jenkins_`.

Sprint 2 points Prometheus at this address: `host.docker.internal:8080`, path `/prometheus/`.
