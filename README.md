# Bill Splitter (CI/CD with Jenkins and Docker)

**Scenario:** a group of friends eats out. They enter the bill, an optional tip, and the number of people, and get each person's exact share in cents. The shares always add up to the total, so nobody pays a cent too much or too little. Because it handles money, a bad deploy would be costly, so every change must pass the pipeline before it reaches production.

## Endpoints

| Route | Example | Answer |
|---|---|---|
| `GET /health` | `/health` | `OK` |
| `GET /split` | `/split?total=100&people=3&tip=10` | `{"grandTotalCents":11000,"tipCents":1000,"sharesCents":[3667,3667,3666]}` |

Bad input returns `400` with an `error` message.

## Run it

Requires Node.js 20+. No dependencies.

```powershell
npm start            # http://localhost:8080
npm test             # unit + HTTP tests
```

Docker:

```powershell
docker build -t bill-splitter .
docker run --rm -p 8080:8080 bill-splitter
```

Addresses in the pipeline: staging `http://localhost:8081`, production `http://localhost:8082`.
Docker Hub: `https://hub.docker.com/r/CHANGE_ME/cicd-bill-splitter`

## Team and work split

Plans, sprint progress and dependencies:

- [Abderrahmen](docs/plans/abderrahmen.md): app and CI
- [Mohamed Ali](docs/plans/mohamed-ali.md): delivery
- [Bouthayna](docs/plans/bouthayna.md): agents and monitoring

- Abderrahmen Ben Nasr: app, tests, Dockerfile, CI stages (features 1-4, 6-7)
- Mohamed Ali: parameters, Docker Hub push, staging, production, email, cleanup (features 5, 8-12)
- Bouthayna: agents and monitoring (features 13-14)

## Branch and review rules

- Never commit to `main` directly. Branch names start with the first name: `abderrahmen/...`, `mohamed/...`, `bouthayna/...`.
- Every change reaches `main` through a pull request that a teammate reviews.
- Commit with your own GitHub identity (`git config user.name` / `user.email`).

## Code reused

None. All code, tests, Dockerfile and Jenkinsfile are original.
