# Jenkins controller, configured by code (jenkins/casc.yaml): no setup wizard, no clicks.
FROM jenkins/jenkins:lts-jdk21

RUN jenkins-plugin-cli --plugins \
    configuration-as-code job-dsl workflow-aggregator git junit credentials-binding \
    mailer ws-cleanup pipeline-stage-view prometheus blueocean

COPY casc.yaml /var/jenkins_conf/casc.yaml
COPY export-agent-secrets.groovy /usr/share/jenkins/ref/init.groovy.d/export-agent-secrets.groovy

USER root
# Owned by jenkins so the named volume mounted here is writable by the controller.
RUN mkdir /agent-secrets && chown jenkins:jenkins /agent-secrets
USER jenkins

# ALLOW_LOCAL_CHECKOUT: the job clones the repo mounted at /repo (file:///repo).
ENV CASC_JENKINS_CONFIG=/var/jenkins_conf/casc.yaml \
    JAVA_OPTS="-Djenkins.install.runSetupWizard=false -Dhudson.plugins.git.GitSCM.ALLOW_LOCAL_CHECKOUT=true"
