# GoRest Users API Tests

## Candidate

| | |
| --- | --- |
| **Name** | Radu Muhammad Rodu Muslim |
| **Position** | QA Test Engineer |
| **Company** | Collabera |
| **Assessment** | Assessment Opportunity at Collabera – QA Test Engineer |

Runnable API tests for the QA Engineer technical assessment, targeting [GoRest](https://gorest.co.in/public/v2/users).

The primary executable is a **Postman collection**. A Node.js runner is included as an optional alternative.

## Test scenarios

| # | Request | Assertion |
| --- | --- | --- |
| 1 | `POST /public/v2/users` | Create a user with name, gender, email, and status. The returned `id` is numerical. |
| 2 | `GET /public/v2/users` | The first entry `status` is only `active` or `inactive`. |

Scenario 1 (POST) requires a Bearer token. Scenario 2 (GET) does not.

## Repository structure

```text
.
├── README.md
├── .env.example
├── package.json
├── postman/
│   ├── GoRest_Users_API.postman_collection.json
│   └── GoRest.postman_environment.json
└── tests/
    └── gorest.api.test.js
```

| Path | Purpose |
| --- | --- |
| `postman/GoRest_Users_API.postman_collection.json` | Executable Postman tests for both scenarios |
| `postman/GoRest.postman_environment.json` | Postman environment (`baseUrl`, `token`) |
| `tests/gorest.api.test.js` | Optional Node.js equivalent of the same scenarios |
| `.env.example` | Template for the Node.js token |

## Setup

1. Sign in at [https://gorest.co.in](https://gorest.co.in).
2. Create a token at [https://gorest.co.in/my-account/access-tokens](https://gorest.co.in/my-account/access-tokens).
3. Keep the token out of git. Do not commit `.env`.

## How to run

### Postman

1. Import `postman/GoRest_Users_API.postman_collection.json`.
2. Import `postman/GoRest.postman_environment.json`.
3. Select the **GoRest QA Assessment** environment.
4. Set the `token` variable to your GoRest access token.
5. Run the collection.

Expected result: **6 passing** assertions.

### Node.js (optional)

Requires [Node.js 18+](https://nodejs.org/). No `npm install` is needed.

```powershell
copy .env.example .env
```

Put the token in `.env`:

```env
GOREST_TOKEN=your_token_here
```

```bash
npm test
```

Expected result: **2 passing** tests.

## Notes

- Scenario 1 uses a unique email (`radu.qa.<timestamp>@mail.test`) so repeated runs are not rejected as duplicates.
- Scenario 1 returns `401 Authentication failed` until a valid token is set.
