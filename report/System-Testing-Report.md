# Panda-Lite API: System Testing Report

- **Tester:** Khademul Hoque Dipto
- **Context:** University STQA assignment, tested against the course sandbox with my own assigned key
- **API under test:** Panda-Lite, a food-delivery REST API (customers order, restaurants prepare, riders deliver)
- **Tool:** Postman (post-response scripts with `pm.test`, Collection Runner)
- **Period:** August to September 2026

**Result in one line:** 26 test cases executed, **19 passed, 7 failed**. The 7 failures are 7 defects: **1 Critical, 5 High, 1 Medium**. Six observations and one candidate finding are listed separately and are not counted as defects.

**Contents:** 1. Test Plan, 2. Test Cases, 3. Defect Reports, 4. Individual Reflection, Appendix A: Evidence index.

> TODO-D6 note: the requestId of the short-password response was cut off in my capture, so that ID is still a placeholder. The result itself is shown in the screenshots listed in Appendix A.

---

## 1. Test Plan

### 1.1 Scope

I tested three endpoint groups: menu items (GET list, POST create, PATCH update), registration, and a few order checks (place, cancel, accept). Not covered: ratings, the rider flow, the rest of the order lifecycle and the restaurant list endpoints. The gaps are listed in 1.7.

### 1.2 Approach

- I read the API documentation and turned each documented failure condition for the endpoints in scope into a test.
- I added probes the documentation does not list: malformed IDs, negative numbers and odd e-mail strings.
- Test requests carry a post-response script that asserts the status code and the error message. A failing assertion is a defect candidate. Before logging it I check it against the documentation and against the request that produced the response.
- Every response from the sandbox contains `_lab.requestId`. **Test case IDs and defect IDs are the last 6 characters of that requestId**, so each result can be matched to a request on the server side.
- Setup is scripted: a pre-request script generates a unique e-mail, then register, login, create restaurant and create menu item each save their output (token, IDs) into environment variables for the tests that follow.

### 1.3 Test design techniques

| **Technique** | **Where I used it** |
|---|---|
| Requirement-based | Every documented 400, 401, 403 and 404 for the endpoints in scope |
| Equivalence partitioning | Valid versus invalid sort_by, filter_field and ID format |
| Boundary value analysis | Negative price and stock, omitted stockQuantity, password of 5 characters (limit is 6) |
| Negative testing and error guessing | Malformed IDs, malformed e-mail addresses, missing fields |
| Permission and ownership checks | Customer token on a restaurant-owner endpoint, requests without a token |
| Sensitive data check | Scanning response bodies for passwordHash |


### 1.4 Environment and test data

- Postman environment variables: `BASE_URL`, `X-STQA-KEY` (secret, not in this repo), `baerer token`, `customer_token`, `rider_token`, `restaurant_id`, `menu_item_id`, `order_id`, `restro_email`, `restro_user_id`. The spelling `baerer token` is kept as it is in my collection.
- Every request sends the `X-STQA-Key` header. Authenticated requests also send a Bearer token.
- Test accounts are created by the setup requests. They use made-up names and e-mail addresses.

### 1.5 Severity rubric

| **Severity** | **Meaning** | **Defects** |
|---|---|---|
| **Critical** | Security or privacy breach, or data loss | D7 |
| **High** | Documented behaviour is broken, or the server fails with 500 on ordinary bad input | D1, D2, D3, D4, D6 |
| **Medium** | Expected validation is missing but the documentation does not state it, and the failure is safe | D5 |
| **Low** | Cosmetic or wording issues | none |


### 1.6 Test specifications by endpoint

The last column links each row to the test case IDs in section 2. A row that says "setup request" was exercised by the scripted setup chain and is not counted among the 26.

#### GET /restaurants/:id/menu

| **Input** | **Expected status** | **Expected response** | **Covered by** |
|---|---|---|---|
| Valid restaurant ID, valid token | 200 | menuItems array, including unavailable items | `1e58a3` |
| No token | 401 | Missing token | `d60417` |
| Malformed restaurant ID (invalid-id-123) | 404 | Restaurant not found | `1f2eeb` |
| sort_by=asc and sort_by=desc | 200 | Items ordered by createdAt | `d6a673`, `9d9e0e` |
| sort_by=random | 400 | sort_by must be either 'asc' or 'desc' | `6d1179` |
| filter_field=isAvailable and filter_value=true | 200 | Only items with isAvailable true | `0e4440` |
| filter_field=color and filter_value=red | 400 | filter_field must be one of: id, restaurantId, name, price, stockQuantity, isAvailable, createdAt | `e38028` |
| filter_value=true without filter_field | 400 | filter_field is required when filter_value is provided | `f9a368` |


#### POST /restaurants/:id/menu

| **Input** | **Expected status** | **Expected response** | **Covered by** |
|---|---|---|---|
| Valid name, price and stockQuantity | 201 | New menu item, isAvailable true when stock is above 0 | setup request (menu) |
| Missing name | 400 | name and price are required | `940bc4` |
| Missing price | 400 | name and price are required | `d13055` |
| Missing stockQuantity | 201 | The doc only requires name and price, so I expected stockQuantity 0 and isAvailable false | `64ebbe` |
| price -100 | 400 | price and stockQuantity must be non-negative | `cd7061` |
| stockQuantity -5 | 400 | price and stockQuantity must be non-negative | `887567` |
| name xzw12# | 201 | The doc has no rule on item names (see O1) | `9718fa` |


#### PATCH /menu-items/:id

| **Input** | **Expected status** | **Expected response** | **Covered by** |
|---|---|---|---|
| No token | 401 | Missing token | `905def` |
| Malformed menu item ID (invalid-id-999) | 404 | Menu item not found | `bfbae2` |
| price -500 | 400 | price and stockQuantity must be non-negative | `a3aac3` |
| stockQuantity -10 | 400 | price and stockQuantity must be non-negative | `28996f` |
| Customer token (not the owner) | 403 | Only the restaurant owner can manage the menu | `66862c` |


#### POST /auth/register

| **Input** | **Expected status** | **Expected response** | **Covered by** |
|---|---|---|---|
| Valid registration | 201 | User object without passwordHash | setup request (register as a restro) |
| Password of 5 characters | 400 | Password must be at least 6 characters long | `TODO-D6` |
| E-mail without a domain (x@.com) | 400 | Not stated in the doc. An address without a domain cannot receive mail, so I expected a validation error | `59c432` |


#### Orders

| **Endpoint and input** | **Expected status** | **Expected response** | **Covered by** |
|---|---|---|---|
| POST /orders without token | 401 | Missing token | `804654` |
| POST /orders with restaurantId but no items | 400 | restaurantId and at least one item are required | `d30b58` |
| PATCH /orders/:id/cancel from placed | 200 | status cancelled, cancellationFee 0 | `0db76e` |
| PATCH /orders/:id/status, accept by the restaurant owner | 200 | Updated order. The doc says passwordHash is never returned by any endpoint, so the body must not contain it | `255d14` |


### 1.7 Coverage gaps (not tested)

- **GET menu:** filter_field without filter_value, filters on name, price and stockQuantity, a well-formed UUID that does not exist.
- **POST menu:** no-token, non-owner and unknown-restaurant cases.
- **PATCH menu item:** an update by a different restaurant owner (only a customer token was tried), and the rule that isAvailable turns false when stock reaches 0.
- **Register:** missing fields, invalid role, duplicate e-mail (409).
- **Orders:** closed restaurant, invalid items, insufficient stock, the role check on placing an order (see C1), cancel from accepted (penalty), cancel after preparing, the remaining status transitions, rider claim and ratings.

---

## 2. Test Cases

The ID is the last 6 characters of the requestId of the response I judged. For a failing test it is also the defect ID. **The short-password test has a placeholder ID (TODO-D6)** because its requestId was cut off in my capture.


| **ID** | **Short Title** | **Pre-conditions** | **Steps** | **Expected Status** | **Actual Status** | **Verdict** |
|---|---|---|---|---|---|---|
| `1e58a3` | Valid request returns the menu | Restaurant with at least one item, owner token | `GET /restaurants/:id/menu`: Send the request with the owner's Bearer token and X-STQA-Key | 200 | 200 | **PASS** |
| `d60417` | No token is rejected | Restaurant exists | `GET /restaurants/:id/menu`: Send the request without an Authorization header | 401 | 401 | **PASS** |
| `1f2eeb` | Malformed restaurant ID | Owner token | `GET /restaurants/:id/menu`: Use the path /restaurants/invalid-id-123/menu with a valid token | 404 | 500 | **FAIL** (D1) |
| `940bc4` | Missing name | Restaurant exists, owner token | `POST /restaurants/:id/menu`: Send a body with price and stockQuantity only | 400 | 400 | **PASS** |
| `d13055` | Missing price | Restaurant exists, owner token | `POST /restaurants/:id/menu`: Send a body with name and stockQuantity only | 400 | 400 | **PASS** |
| `64ebbe` | Missing stockQuantity | Restaurant exists, owner token | `POST /restaurants/:id/menu`: Send a body with name and price only | 201 | 201 | **PASS** |
| `cd7061` | Negative price | Restaurant exists, owner token | `POST /restaurants/:id/menu`: Send a body with price -100 | 400 | 400 | **PASS** |
| `887567` | Negative stockQuantity | Restaurant exists, owner token | `POST /restaurants/:id/menu`: Send a body with stockQuantity -5 | 400 | 400 | **PASS** |
| `9718fa` | Special characters in item name | Restaurant exists, owner token | `POST /restaurants/:id/menu`: Send a body with name xzw12# | 201 | 201 | **PASS** (O1) |
| `0e4440` | Filter by isAvailable=true | Menu with available and unavailable items | `GET /restaurants/:id/menu`: Add ?filter_field=isAvailable&filter_value=true | 200 | 200 | **PASS** |
| `e38028` | Filter field not allowed | Restaurant exists, owner token | `GET /restaurants/:id/menu`: Add ?filter_field=color&filter_value=red | 400 | 400 | **PASS** |
| `f9a368` | filter_value without filter_field | Restaurant exists, owner token | `GET /restaurants/:id/menu`: Add ?filter_value=true | 400 | 400 | **PASS** |
| `6d1179` | Invalid sort_by value | Restaurant exists, owner token | `GET /restaurants/:id/menu`: Add ?sort_by=random | 400 | 400 | **PASS** |
| `d6a673` | Sort ascending | Menu with several items | `GET /restaurants/:id/menu`: Add ?sort_by=asc | 200 | 200 | **PASS** |
| `9d9e0e` | Sort descending | Menu with several items | `GET /restaurants/:id/menu`: Add ?sort_by=desc | 200 | 200 | **PASS** |
| `a3aac3` | Negative price | Menu item exists, owner token | `PATCH /menu-items/:id`: Send a body with price -500 | 400 | 500 | **FAIL** (D3) |
| `28996f` | Negative stockQuantity | Menu item exists, owner token | `PATCH /menu-items/:id`: Send a body with stockQuantity -10 | 400 | 500 | **FAIL** (D4) |
| `905def` | No token is rejected | Menu item exists | `PATCH /menu-items/:id`: Send the request without an Authorization header | 401 | 401 | **PASS** |
| `bfbae2` | Malformed menu item ID | Owner token | `PATCH /menu-items/:id`: Use the path /menu-items/invalid-id-999 | 404 | 500 | **FAIL** (D2) |
| `66862c` | Customer cannot edit the menu | Menu item exists, customer-role token | `PATCH /menu-items/:id`: Send the request with a customer token (body: stockQuantity -10) | 403 | 403 | **PASS** |
| `59c432` | E-mail without a domain | None | `POST /auth/register`: Send a registration with email test.customertest@.com | 400 | 201 | **FAIL** (D5) |
| `TODO-D6` | Password shorter than 6 characters | None | `POST /auth/register`: Send a registration with password pass1 (5 characters) | 400 | 201 | **FAIL** (D6) |
| `255d14` | Response must not contain passwordHash (status is fine, body check fails) | Order in placed status, restaurant-owner token | `PATCH /orders/:id/status`: Send body {status: accepted}, then inspect the customer object in the response | 200 | 200 | **FAIL** (D7) |
| `804654` | No token is rejected | Restaurant with a menu item | `POST /orders`: Send the request without an Authorization header | 401 | 401 | **PASS** |
| `d30b58` | Missing items | Account that can place orders, restaurant exists | `POST /orders`: Send a body with restaurantId but no items | 400 | 400 | **PASS** |
| `0db76e` | Cancel from placed is free | Order in placed status, token of the account that placed it | `PATCH /orders/:id/cancel`: Send a cancel request with a reason | 200 | 200 | **PASS** |


**Summary:** 26 executed, **19 PASS, 7 FAIL**. The special-characters test (`9718fa`) passes because the documentation defines no rule on item names (O1). The passwordHash test (`255d14`) has matching status codes (200 and 200); it fails because the body contains `passwordHash`.

| **Endpoint group** | **Executed** | **Passed** | **Failed** |
|---|---|---|---|
| GET /restaurants/:id/menu | 9 | 8 | 1 |
| POST /restaurants/:id/menu | 6 | 6 | 0 |
| PATCH /menu-items/:id | 5 | 2 | 3 |
| POST /auth/register | 2 | 0 | 2 |
| Orders (place, cancel, status) | 4 | 3 | 1 |


---

## 3. Defect Reports

Defects are grouped by theme. The "Test Case No." column holds the ID of the test case that found the defect, which is the same value as the defect ID. Where a defect was seen in more than one run, the other requestId tails are listed under the table.


### 3.1 Group A: server errors on ordinary bad input (D1 to D4)

The server answers 500 where the documentation promises a clean 404 or 400. All four are rated High because documented behaviour is broken and the server fails on input a normal client can send.

| **Defect ID** | **Title** | **Severity** | **Steps to Reproduce** | **Expected** | **Actual** | **Test Case No.** |
|---|---|---|---|---|---|---|
| `1f2eeb` (D1) | Malformed restaurant ID returns 500 | **High** | Log in as a restaurant owner. Send GET /restaurants/invalid-id-123/menu with the Bearer token and X-STQA-Key. | 404, Restaurant not found | 500, Internal server error | `1f2eeb` |
| `bfbae2` (D2) | Malformed menu item ID returns 500 | **High** | Log in as a restaurant owner. Send PATCH /menu-items/invalid-id-999 with body {price: 500}. | 404, Menu item not found | 500, Internal server error | `bfbae2` |
| `a3aac3` (D3) | Negative price returns 500 | **High** | Log in as the restaurant owner. Send PATCH /menu-items/{id} with body {price: -500}. | 400, price and stockQuantity must be non-negative | 500, Internal server error | `a3aac3` |
| `28996f` (D4) | Negative stockQuantity returns 500 | **High** | Log in as the restaurant owner. Send PATCH /menu-items/{id} with body {stockQuantity: -10}. | 400, price and stockQuantity must be non-negative | 500, Internal server error | `28996f` |

D1 also seen in: `be8155`, `d04586`; D3 also seen in: `321d4d`; D4 also seen in: `84c630`, `effa92`, `499811`.


### 3.2 Group B: registration accepts values it should reject (D5, D6)

Both defects sit in the registration handler. D6 breaks a rule the documentation states. D5 is not written in the documentation, so it is rated Medium. Four different malformed e-mail strings were all accepted with 201: `test.customertest@.com`, `test.customertest.com` (no @), `invalidemail`, and an address with a space in it.

| **Defect ID** | **Title** | **Severity** | **Steps to Reproduce** | **Expected** | **Actual** | **Test Case No.** |
|---|---|---|---|---|---|---|
| `59c432` (D5) | Malformed e-mail addresses are accepted | **Medium** | Send POST /auth/register with email test.customertest@.com (valid name, password and role). | 400 with a validation error (the API doc does not state an e-mail rule) | 201, account created | `59c432` |
| `TODO-D6` (D6) | Password shorter than 6 characters is accepted | **High** | Send POST /auth/register with password pass1 (valid name, e-mail and role). | 400, Password must be at least 6 characters long | 201, account created | `TODO-D6` |


### 3.3 Group C: sensitive data exposure (D7)

The documentation says: *passwordHash exists on the internal row but is never returned by any endpoint.* In my runs the response of PATCH /orders/{id}/status (accept) and the response of POST /orders both contained a `customer` object with the account's bcrypt hash. Hashes can be attacked offline, so this is rated Critical. In all my runs the ordering account and the accepting account were the same account (see C1), so I did not verify what a restaurant sees for a different customer. The field is part of the response either way.

| **Defect ID** | **Title** | **Severity** | **Steps to Reproduce** | **Expected** | **Actual** | **Test Case No.** |
|---|---|---|---|---|---|---|
| `255d14` (D7) | passwordHash is returned inside the order response | **Critical** | Place an order with POST /orders. As the restaurant owner, send PATCH /orders/{id}/status with body {status: accepted}. Inspect the customer object in the response. | 200, and no passwordHash anywhere in the body | 200, customer.passwordHash holds a bcrypt hash | `255d14` |

D7 also seen in: `9ccae3` (POST /orders response).


### 3.4 Cascading and duplicate flags

- **D2 repeats the pattern of D1** in another handler: an unhandled error on a malformed ID.
- **D4 duplicates D3**: same handler, different field. One fix in the PATCH validation closes both.
- **D3 and D4 versus POST:** the same negative values get a proper 400 on POST /restaurants/:id/menu (tests `cd7061` and `887567`), so the check exists for POST and is missing for PATCH.
- **D5 and D6** come from the same handler but are separate rules.

### 3.5 Observations (not counted as defects)

| **Ref** | **Observation** | **Evidence** |
|---|---|---|
| O1 | Item names accept special characters and digits (xzw12#, ice and fire%). The API doc has no rule on item names, so I did not log a defect. | requestId tails: `9718fa`; screenshot: `O1_post-menu_special-characters-accepted.png` |
| O2 | price 0 is accepted. The doc rule is non-negative and 0 is non-negative, so this matches the doc. | none captured |
| O3 | A second menu item with the same name is accepted. The doc says nothing about unique names. | requestId tails: `34dee1` |
| O4 | Single-object responses arrive wrapped: PATCH /menu-items/:id returned {menuItems: [ ... ]} and POST /orders returned {orders: [ ... ]}, while the doc shows a plain object. The instructor's format note only talks about endpoints that return arrays, so I could not tell whether this is intended. Not counted as a defect; worth confirming. | requestId tails: `f5ce5b`, `d7b06c`, `9ccae3`; screenshot: `O4_post-orders_response-wrapped-in-array.png` |
| O5 | ID validation is inconsistent between endpoints. POST /orders with a malformed restaurantId returns a clean 400 (restaurantId must be a valid id), while GET /restaurants/:id/menu and PATCH /menu-items/:id return 500 for malformed IDs (D1, D2). This suggests the check exists in one handler and is not reused. I could not see the server code, so this is an inference. | requestId tails: `60f2df` |
| O6 | With a customer token and an invalid body, PATCH /menu-items/:id answers 403, not 500. The ownership check therefore runs before the code path that crashes for the owner (D3, D4). | requestId tails: `66862c` |


### 3.6 Suspected bugs I ruled out

- Special characters in item names (O1) and duplicate item names (O3): the documentation is silent, so they are observations.
- `price: 0` (O2): the rule is non-negative, and 0 is non-negative.
- Two early suspects were mistakes in my own requests: a missing slash in a URL, and a response I had read from a different request. I traced both back and dropped them.

### 3.7 Candidate finding C1 (needs a deliberate test)

In all four orders whose responses I kept, the response shows that the ordering account was a restaurant-role account, and POST /orders still returned success (for example requestId tail `9ccae3`). The documentation says only customer accounts can place orders and that any other role should get 403 with the message `Only customer accounts can place orders`.

I noticed this while reviewing my evidence, not through a planned test, so I have not logged it as a defect. Next step: one deliberate test with a restaurant token on POST /orders, expecting 403.

---

## 4. Individual Reflection

I covered the menu endpoints end to end, plus registration and a handful of order checks. A good part of the effort went into setup: getting a restaurant owner, a restaurant and a menu item created from scripts, so the tests do not depend on data I created by hand. Most defects came from the probes beyond the documented failure conditions (malformed IDs, negative numbers, odd e-mail strings).

The habit that helped most was checking every suspected bug against the documentation and against the request that produced the response. Several suspects did not survive that: two were typos in my own request URLs and three were behaviour the documentation does not forbid. The finding I would flag first is the password hash in order responses.

What I did not get to: the full order lifecycle, ratings, and a deliberate role check on placing orders (C1).

---

## Appendix A: Evidence index

Screenshots are cropped to the Postman window. Password hash values are masked. Where the requestId is visible in the capture, it is noted.


| **File (in evidence/)** | **What it shows** | **Ref** |
|---|---|---|
| `D1_get-menu_malformed-restaurant-id_500.png` | GET /restaurants/invalid-id-123/menu returns 500. requestId visible. | D1 |
| `D2_patch-menu-item_malformed-id_500.png` | PATCH /menu-items/invalid-id-999 returns 500. requestId visible. | D2 |
| `D3_patch-menu-item_negative-price_500.png` | PATCH with price -500 returns 500. requestId visible. | D3 |
| `D4_patch-menu-item_negative-stock_500.png` | PATCH with stockQuantity -10 returns 500. requestId visible. | D4 |
| `D5_register_email-without-domain_201.png` | Registration with test.customertest@.com returns 201. | D5 |
| `D5_register_email-without-at-sign_201.png` | Registration with test.customertest.com (no @) returns 201. | D5 |
| `D5_register_email-invalidemail_201.png` | Registration with the e-mail invalidemail returns 201. | D5 |
| `D5-D6_register_email-with-space-and-5-char-password_201.png` | Registration with a space in the e-mail and a 5-character password returns 201. | D5, D6 |
| `D6_register_short-password_201.png` | Registration with password pass1 (5 characters) returns 201. requestId cut off. | D6 |
| `D7_patch-order-status_passwordHash-exposed.png` | Accepting an order returns customer.passwordHash (value masked). requestId visible. | D7 |
| `D7_postman-assertion-catches-passwordHash.png` | Postman Test Results 1/2: the status check passes, the passwordHash check fails (value masked). | D7 |
| `S1_setup_register-restaurant-owner_201_assertion-passes.png` | Setup request register as a restro returns 201 and its Postman test passes (1/1). | setup |
| `O1_post-menu_special-characters-accepted.png` | Item name xzw12# accepted with 201. | O1 |
| `O4_post-orders_response-wrapped-in-array.png` | POST /orders returns 201 with the order wrapped in an orders array. | O4 |
