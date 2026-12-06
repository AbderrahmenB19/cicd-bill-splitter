# Bill Splitter (CI/CD with Jenkins and Docker)

**Scenario:** a group of friends eats out. They enter the bill, an optional tip, and the number of people, and get each person's exact share in cents. The shares always add up to the total, so nobody pays a cent too much or too little. Because it handles money, a bad deploy would be costly, so every change must pass the pipeline before it reaches production.

## Endpoints

| Route | Example | Answer |
|---|---|---|
| `GET /health` | `/health` | `OK` |
| `GET /split` | `/split?total=100&people=3&tip=10` | `{"grandTotalCents":11000,"tipCents":1000,"sharesCents":[3667,3667,3666]}` |
| `GET /` | `/` | A form that splits one total equally |
| `POST /bill` | see below | Each person's share and who pays whom |

Bad input returns `400` with an `error` message. Amounts are in cents in the answers, so `3667` is 36.67.

### Group bill (`POST /bill`)

Real bills have items that people share unevenly, one payer, and tax and tip. Send JSON:

```json
{
  "people": ["Ana", "Ben", "Cy"],
  "items": [
    { "name": "pizza", "price": 30, "paidBy": "Ana" },
    { "name": "wine", "price": 12, "sharedBy": ["Ana", "Ben"], "paidBy": "Ben" }
  ],
  "taxPercent": 10,
  "tipPercent": 15
}
```

- `sharedBy` defaults to everyone. `paidBy` defaults to the first person.
- Tax and tip are spread over each person's items, in proportion to what they ate. `extrasPaidBy` says who paid them (default: the first person).
- Every amount is exact to the cent. The totals add up to the bill.
- `transfers` lists the fewest payments that settle all balances, for example `{"from":"Ben","to":"Ana","cents":1234}`.
- Limits: up to 50 people, 200 items, and a body of 100 KB.

Example:

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8080/bill -ContentType 'application/json' -Body '{"people":["Ana","Ben"],"items":[{"price":20,"paidBy":"Ana"}]}'
```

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
Docker Hub: `https://hub.docker.com/r/mohamealizorgui/cicd-bill-splitter`

### The whole pipeline locally

`ci/docker-compose.yml` starts Jenkins (http://localhost:8080), both agents and Mailpit (http://localhost:8025), already configured: nodes, job, SMTP and credentials. The job builds this local clone, branch `JOB_BRANCH`.

```powershell
cd ci
copy .env.example .env    # set JENKINS_ADMIN_PASSWORD; Docker Hub user and token to push
docker compose up -d --build
```

Log in as `admin`, open the `cicd-bill-splitter` job, then **Build with Parameters**. Without Docker Hub credentials, uncheck `PUSH_IMAGE`.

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
