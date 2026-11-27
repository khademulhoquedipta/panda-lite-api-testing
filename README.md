# Panda-Lite API: System Testing

I tested a food-delivery REST API (menu, registration and order endpoints) with Postman: **26 test cases and 7 defects**. One defect is critical: the API returns users' password hashes inside order responses. Test requests carry scripts that assert the expected status code and error message, so a bug shows up as a failing assertion instead of something I have to spot by eye.

This started as a university STQA assignment. All requests went to the course sandbox with my own assigned key. The key, any tokens and the instructor's API documentation are not in this repository.

**Start here:** [Full report](report/System-Testing-Report.md) / [Test cases (CSV)](results/test-cases.csv) / [Defects (CSV)](results/defects.csv) / [Screenshots](evidence/) / [Requests and code](postman/requests.md) / [Postman files](postman/)

## Results at a glance

| **Item** | **Result** |
|---|---|
| **Scope** | Menu items (GET, POST, PATCH), registration, order placement, cancel and status update |
| **Test cases executed** | **26** |
| **Passed / failed** | **19 / 7** |
| **Defects logged** | **7** (1 Critical, 5 High, 1 Medium) |
| **Not counted as defects** | 6 observations and 1 candidate finding, written up separately |
| **Tools** | Postman, JavaScript assertions (`pm.test`), Collection Runner |
| **Techniques** | Requirement-based, boundary values, equivalence classes, negative and permission tests |

![Test results by endpoint group and defects by severity](results/results-summary.png)

## What I found

| **Ref** | **ID** | **Severity** | **Endpoint** | **Finding** |
|---|---|---|---|---|
| D7 | `255d14` | **Critical** | PATCH /orders/:id/status (also POST /orders) | The response contains `customer.passwordHash`. The API doc says it is never returned by any endpoint. Also present in the `POST /orders` response. |
| D1 | `1f2eeb` | **High** | GET /restaurants/:id/menu | Malformed restaurant ID returns 500 instead of 404. |
| D2 | `bfbae2` | **High** | PATCH /menu-items/:id | Malformed menu item ID returns 500 instead of 404. |
| D3 | `a3aac3` | **High** | PATCH /menu-items/:id | Negative price returns 500 instead of 400. `POST` rejects the same input correctly. |
| D4 | `28996f` | **High** | PATCH /menu-items/:id | Negative stock returns 500 instead of 400. Same handler as D3. |
| D6 | `TODO-D6` | **High** | POST /auth/register | A 5-character password is accepted. The doc requires at least 6. |
| D5 | `59c432` | **Medium** | POST /auth/register | E-mails without a domain, without an @ or with a space are accepted. The doc has no e-mail rule, hence Medium. |

The ID is the last 6 characters of the `_lab.requestId` the sandbox returned for that response, so every finding can be traced to a real request.

### The critical one: password hashes in order responses

The API documentation says `passwordHash` is never returned by any endpoint. When a restaurant accepts an order, the response includes a `customer` object with the bcrypt hash of that account's password. The same field appears in the `POST /orders` response. Bcrypt hashes can be attacked offline, so I rated it Critical. A Postman assertion catches it on every run.

![passwordHash returned in an order response, value masked](evidence/D7_patch-order-status_passwordHash-exposed.png)

### Server errors on ordinary bad input

Four defects share one theme: the server answers 500 where the documentation promises a clean 404 or 400. Malformed IDs break `GET /restaurants/:id/menu` and `PATCH /menu-items/:id`, and a negative price or stock breaks `PATCH /menu-items/:id`. `POST /restaurants/:id/menu` rejects the same negative values with a proper 400, and `POST /orders` handles a malformed `restaurantId` cleanly, so the checks exist in some handlers and are missing in others.

![PATCH with a negative price returns 500](evidence/D3_patch-menu-item_negative-price_500.png)

### Registration accepts what it should not

A 5-character password is accepted although the documentation requires at least 6. E-mail addresses without a domain, without an @, or with a space are accepted too. The e-mail rule is not written in the documentation, so I rated it Medium and said so in the report.

## How I tested

- I read the API documentation and turned each documented failure condition into a test.
- I added probes the documentation does not list: malformed IDs, negative numbers and odd e-mail strings.
- Setup is scripted. A pre-request script generates a unique e-mail, then register, login, create restaurant and create menu item save their output (token, IDs) into environment variables for the tests that follow.
- Every test case and defect carries the last 6 characters of a real `_lab.requestId`.
- Before logging a bug I checked it against the documentation and against the request that produced the response.

### Suspected bugs I ruled out

- Special characters in item names are accepted. The documentation has no rule for names, so it is an observation, not a defect.
- `price: 0` is accepted. The rule is non-negative, and 0 is non-negative.
- Two early suspects were mistakes in my own requests: a missing slash in a URL, and a response I had read from a different request. I traced both back and dropped them.

## Not covered yet

- Rest of the order lifecycle (prepare, ready, rider claim, pick-up, delivery), cancel from `accepted`, and ratings.
- Filters on name, price and stock, and `filter_field` without `filter_value`.
- Permission tests on `POST /restaurants/:id/menu`, and PATCH by a different restaurant owner.
- A deliberate role check on `POST /orders`. In the orders I kept, the ordering account was a restaurant-role account and the request still succeeded (candidate finding C1 in the report).

## Repository layout

```
.
|-- README.md
|-- report/
|   `-- System-Testing-Report.md      test plan, test cases, defect reports, reflection
|-- results/
|   |-- test-cases.csv                all 26 test cases
|   |-- defects.csv                   all 7 defects
|   `-- results-summary.png           chart used above
|-- evidence/                         cropped screenshots, hash values masked
|-- postman/
|   |-- README.md                     variables, request order, export and run instructions
|   |-- requests.md                   every request: method, URL, auth, body, script
|   |-- Panda-Lite_API-Tests.postman_collection.json   the exported collection
|   |-- environment.template.json     variable names only, no secrets
|   |-- bodies/                       JSON body of every request that sends one
|   `-- scripts/
|       |-- setup/                    setup chain: unique e-mail, login, save token and IDs
|       `-- tests/                    one assertion script per test case (T01 to T26)
|-- tools/
|   `-- make_chart.py                 rebuilds the results chart from the CSV files
`-- .gitignore
```

## Run it yourself

1. Import `postman/Panda-Lite_API-Tests.postman_collection.json` into Postman.
2. Create an environment from `postman/environment.template.json` and fill in `BASE_URL` and `X-STQA-KEY`. Both come from the course and are not included here.
3. Run the folder with the Collection Runner. The setup requests (`register as a restro`, `log in as a restro`, `restro`, `menu`) come first and fill the other variables.

Command line with Newman:

```bash
npm install -g newman
newman run postman/Panda-Lite_API-Tests.postman_collection.json -e postman/my-env.postman_environment.json
```

I ran the suite with the Collection Runner. The Newman command is the equivalent command-line call. The sandbox API belongs to the course, so without access you can still read the report, the CSV files and the screenshots.

## Code in this repo

- `postman/scripts/setup/`: pre-request and post-response scripts of the setup chain.
- `postman/scripts/tests/`: one assertion script per test case. Scripts for failing tests carry a `Fails today` comment with the defect reference.
- `postman/bodies/`: the JSON body of every request that sends one.
- `postman/requests.md`: every request in one table with method, URL, auth, body and script.
- `tools/make_chart.py`: rebuilds the results chart from the CSV files (`pip install matplotlib`, then `python tools/make_chart.py`).

## Skills this project shows

- API testing with Postman: environments, variable chaining, pre-request and post-response scripts.
- Test design: requirement-based, boundary values, equivalence classes, negative and permission tests.
- Assertions in JavaScript (`pm.test`, Chai).
- Defect reporting: reproducible steps, expected versus actual, severity with a written rubric, grouping and duplicate flags.
- Security awareness: spotting sensitive-data exposure, and redacting secrets and hashes from evidence.
- Judgement: separating defects from specification gaps and from my own mistakes.

## Possible next steps

- Run the suite with Newman in GitHub Actions against a fresh sandbox.
- Cover the rest of the order lifecycle, ratings and the restaurant list endpoints.
- Add JSON-schema checks for response shapes, which would flag the extra `passwordHash` field and the wrapped responses in one place.

## Author

**Kh**
