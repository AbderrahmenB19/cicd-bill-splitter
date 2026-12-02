# Jenkins inbound agent for the bill splitter (Lab 6, parts 2 and 7).
# One image for both agents:
#   - Node.js 22 for the Build and Tests stages (label linux)
#   - the Docker CLI and curl for the image, push and deploy stages (label docker)
# Build it with: docker build -t docker-agent agents/
FROM jenkins/inbound-agent:latest-jdk21

USER root

RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/*

# Same Node.js major version as the app image (node:22-alpine).
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/node

# Docker CLI only. The docker-agent uses the host's Docker through the mounted socket.
COPY --from=docker:27-cli /usr/local/bin/docker /usr/local/bin/docker

USER jenkins
