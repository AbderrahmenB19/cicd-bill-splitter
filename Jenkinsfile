// Starter pipeline. Owners: CI = Abderrahmen (features 1-4, 6-7), CD = Mohamed Ali (5, 8-12), Agents/monitoring = Bouthayna (13-14).
// Runs locally with ci/docker-compose.yml (Jenkins, agents, Mailpit). DOCKER_REPO is the team's Docker Hub repo.
pipeline {
  agent none

  parameters {
    choice(name: 'DEPLOY_ENV', choices: ['staging', 'production'], description: 'staging = stop after staging; production = also deploy after approval')
    booleanParam(name: 'RUN_HTTP_TESTS', defaultValue: true, description: 'Run the HTTP (integration) tests')
    booleanParam(name: 'PUSH_IMAGE', defaultValue: true, description: 'Push the image to Docker Hub (uncheck on a local Jenkins without Docker Hub credentials)')
  }

  environment {
    VERSION     = "1.0.${env.BUILD_NUMBER}"
    DOCKER_REPO = 'mohamealizorgui/cicd-bill-splitter'
  }

  stages {
    stage('Build') {
      agent { label 'linux' }
      steps {
        sh 'node --check src/server.js && node --check src/split.js'
        archiveArtifacts artifacts: 'src/**/*.js, package.json, Dockerfile', fingerprint: true
        stash name: 'app', includes: 'src/**, package.json, Dockerfile'
      }
      post { always { cleanWs() } }
    }

    stage('Tests') {
      parallel {
        stage('Unit tests') {
          agent { label 'linux' }
          steps {
            unstash 'app'
            // || true: a failing test must not fail the stage; junit marks the build yellow instead
            sh 'mkdir -p build/test-results && node --test --test-reporter=junit --test-reporter-destination=build/test-results/unit.xml "test/unit/*.test.js" || true'
            junit 'build/test-results/unit.xml'
            archiveArtifacts artifacts: 'build/test-results/*.xml', fingerprint: true
          }
          post { always { cleanWs() } }
        }
        stage('HTTP tests') {
          when { expression { params.RUN_HTTP_TESTS } }
          agent { label 'linux' }
          steps {
            unstash 'app'
            sh 'mkdir -p build/test-results && node --test --test-reporter=junit --test-reporter-destination=build/test-results/http.xml "test/http/*.test.js" || true'
            junit 'build/test-results/http.xml'
            archiveArtifacts artifacts: 'build/test-results/*.xml', fingerprint: true
          }
          post { always { cleanWs() } }
        }
      }
    }

    stage('Docker image') {
      // Only when every test passed: a yellow (unstable) build gets no image
      when { expression { currentBuild.currentResult == 'SUCCESS' } }
      agent { label 'docker' }
      steps {
        unstash 'app'
        sh "docker build -t ${DOCKER_REPO}:${VERSION} ."
      }
      post { always { cleanWs() } }
    }

    stage('Push') {
      when { allOf { expression { currentBuild.currentResult == 'SUCCESS' }; expression { params.PUSH_IMAGE } } }
      agent { label 'docker' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DH_USER', passwordVariable: 'DH_TOKEN')]) {
          sh 'echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin'
          sh "docker push ${DOCKER_REPO}:${VERSION}"
        }
      }
      post { always { cleanWs() } }
    }

    stage('Staging') {
      when { expression { currentBuild.currentResult == 'SUCCESS' } }
      agent { label 'docker' }
      steps {
        sh 'docker rm -f bill-staging || true'
        sh "docker run -d --name bill-staging -p 8081:8080 ${DOCKER_REPO}:${VERSION}"
        smokeTest(8081)
      }
      post { always { cleanWs() } }
    }

    stage('Approval') {
      // beforeInput: check the condition first, so a staging build does not wait for approval
      when { beforeInput true; allOf { expression { currentBuild.currentResult == 'SUCCESS' }; expression { params.DEPLOY_ENV == 'production' } } }
      input { message 'Deploy to production?' }
      steps { echo 'Approved' }
    }

    stage('Production') {
      when { allOf { expression { currentBuild.currentResult == 'SUCCESS' }; expression { params.DEPLOY_ENV == 'production' } } }
      agent { label 'docker' }
      steps {
        sh 'docker rm -f bill-prod || true'
        sh "docker run -d --name bill-prod -p 8082:8080 ${DOCKER_REPO}:${VERSION}"
        smokeTest(8082)
      }
      post { always { cleanWs() } }
    }
  }

  post {
    success {
      mail to: 'abderrahmenbennacer622@gmail.com', subject: "SUCCESS bill-splitter ${VERSION}", body: "Build ${env.BUILD_URL} succeeded."
    }
    failure {
      mail to: 'abderrahmenbennacer622@gmail.com', subject: "FAILED bill-splitter ${VERSION}", body: "Build ${env.BUILD_URL} failed."
    }
    unstable {
      mail to: 'abderrahmenbennacer622@gmail.com', subject: "UNSTABLE bill-splitter ${VERSION}", body: "Build ${env.BUILD_URL} has failing tests."
    }
  }
}

// Smoke test: the app needs a moment to start, so try /health for up to 20 s.
// The agent runs in a container: the published port is on the host (host.docker.internal).
def smokeTest(int port) {
  sh """
    for i in \$(seq 1 20); do
      [ "\$(curl -fsS http://host.docker.internal:${port}/health)" = "OK" ] && exit 0
      sleep 1
    done
    echo "Smoke test failed: /health on port ${port} did not answer OK"
    exit 1
  """
}
