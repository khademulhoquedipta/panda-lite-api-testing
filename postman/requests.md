# Requests and code used

Every request, request body and script used in this test, in one place. The exported Postman collection is the source of truth; the scripts and bodies here are readable copies. Assertion wording may differ slightly from the scripts inside my Postman requests.

All requests send the header `X-STQA-Key: {{X-STQA-KEY}}`. Authenticated requests also send `Authorization: Bearer <token>`. `{{BASE_URL}}` is the course sandbox (not published here). Variables are described in [README.md](README.md).

## Setup requests

These run first and fill the environment variables the tests need.

| **Step** | **Request** | **Method and URL** | **Auth** | **Body** | **Pre-request script** | **Post-response script** |
|---|---|---|---|---|---|---|
| S1 | register as a restro | `POST {{BASE_URL}}/auth/register` | none | [S1_register-restaurant-owner.json](bodies/S1_register-restaurant-owner.json) | [01_register-restaurant.pre-request.js](scripts/setup/01_register-restaurant.pre-request.js) | [01_register-restaurant.post-response.js](scripts/setup/01_register-restaurant.post-response.js) |
| S2 | log in as a restro | `POST {{BASE_URL}}/auth/login` | none | [S2_login-restaurant-owner.json](bodies/S2_login-restaurant-owner.json) | none | [02_login-restaurant.post-response.js](scripts/setup/02_login-restaurant.post-response.js) |
| S3 | restro (create restaurant) | `POST {{BASE_URL}}/restaurants` | `Bearer {{baerer token}}` | [S3_create-restaurant.json](bodies/S3_create-restaurant.json) | none | [03_create-restaurant.post-response.js](scripts/setup/03_create-restaurant.post-response.js) |
| S4 | menu (create menu item) | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [S4_create-menu-item.json](bodies/S4_create-menu-item.json) | none | [04_create-menu-item.post-response.js](scripts/setup/04_create-menu-item.post-response.js) |
| S5 | customer register | `POST {{BASE_URL}}/auth/register` | none | [S5_register-customer.json](bodies/S5_register-customer.json) | none | none |
| S6 | customer login | `POST {{BASE_URL}}/auth/login` | none | [S6_login-customer.json](bodies/S6_login-customer.json) | none | [05_login-customer.post-response.js](scripts/setup/05_login-customer.post-response.js) |
| S7 | rider register | `POST {{BASE_URL}}/auth/register` | none | [S7_register-rider.json](bodies/S7_register-rider.json) | none | none |
| S8 | rider login | `POST {{BASE_URL}}/auth/login` | none | [S8_login-rider.json](bodies/S8_login-rider.json) | none | [06_login-rider.post-response.js](scripts/setup/06_login-rider.post-response.js) |
| S9 | place order | `POST {{BASE_URL}}/orders` | `Bearer token of the ordering account` | [S9_place-order.json](bodies/S9_place-order.json) | none | [07_place-order.post-response.js](scripts/setup/07_place-order.post-response.js) |

S3 used slightly different restaurant names between runs. S7 and S8 were created for order lifecycle tests that I did not complete.

## Test requests (26)

Row number is the order in the test case table of the report. The ID is the last 6 characters of the `_lab.requestId` of the judged response (`TODO-D6` is a placeholder, see the report).

| **No** | **Test ID** | **Short title** | **Method and URL** | **Auth** | **Body** | **Post-response script** | **Notes** |
|---|---|---|---|---|---|---|---|
| 1 | `1e58a3` | Valid request returns the menu | `GET {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | none | [T01_get-menu-valid.js](scripts/tests/T01_get-menu-valid.js) |  |
| 2 | `d60417` | No token is rejected | `GET {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | none | none | [T02_get-menu-no-token.js](scripts/tests/T02_get-menu-no-token.js) |  |
| 3 | `1f2eeb` | Malformed restaurant ID | `GET {{BASE_URL}}/restaurants/invalid-id-123/menu` | `Bearer {{baerer token}}` | none | [T03_get-menu-malformed-id.js](scripts/tests/T03_get-menu-malformed-id.js) |  |
| 4 | `940bc4` | Missing name | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [T04_post-menu-missing-name.json](bodies/T04_post-menu-missing-name.json) | [T04_post-menu-missing-name.js](scripts/tests/T04_post-menu-missing-name.js) |  |
| 5 | `d13055` | Missing price | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [T05_post-menu-missing-price.json](bodies/T05_post-menu-missing-price.json) | [T05_post-menu-missing-price.js](scripts/tests/T05_post-menu-missing-price.js) |  |
| 6 | `64ebbe` | Missing stockQuantity | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [T06_post-menu-missing-stock.json](bodies/T06_post-menu-missing-stock.json) | [T06_post-menu-missing-stock.js](scripts/tests/T06_post-menu-missing-stock.js) |  |
| 7 | `cd7061` | Negative price | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [T07_post-menu-negative-price.json](bodies/T07_post-menu-negative-price.json) | [T07_post-menu-negative-price.js](scripts/tests/T07_post-menu-negative-price.js) |  |
| 8 | `887567` | Negative stockQuantity | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [T08_post-menu-negative-stock.json](bodies/T08_post-menu-negative-stock.json) | [T08_post-menu-negative-stock.js](scripts/tests/T08_post-menu-negative-stock.js) |  |
| 9 | `9718fa` | Special characters in item name | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [T09_post-menu-special-characters-name.json](bodies/T09_post-menu-special-characters-name.json) | [T09_post-menu-special-characters-name.js](scripts/tests/T09_post-menu-special-characters-name.js) | stockQuantity was omitted or 0 in my run (the response shows 0) |
| 10 | `0e4440` | Filter by isAvailable=true | `GET {{BASE_URL}}/restaurants/{{restaurant_id}}/menu?filter_field=isAvailable&filter_value=true` | `Bearer {{baerer token}}` | none | [T10_get-menu-filter-available.js](scripts/tests/T10_get-menu-filter-available.js) |  |
| 11 | `e38028` | Filter field not allowed | `GET {{BASE_URL}}/restaurants/{{restaurant_id}}/menu?filter_field=color&filter_value=red` | `Bearer {{baerer token}}` | none | [T11_get-menu-filter-invalid-field.js](scripts/tests/T11_get-menu-filter-invalid-field.js) |  |
| 12 | `f9a368` | filter_value without filter_field | `GET {{BASE_URL}}/restaurants/{{restaurant_id}}/menu?filter_value=true` | `Bearer {{baerer token}}` | none | [T12_get-menu-filter-value-only.js](scripts/tests/T12_get-menu-filter-value-only.js) |  |
| 13 | `6d1179` | Invalid sort_by value | `GET {{BASE_URL}}/restaurants/{{restaurant_id}}/menu?sort_by=random` | `Bearer {{baerer token}}` | none | [T13_get-menu-sort-invalid.js](scripts/tests/T13_get-menu-sort-invalid.js) |  |
| 14 | `d6a673` | Sort ascending | `GET {{BASE_URL}}/restaurants/{{restaurant_id}}/menu?sort_by=asc` | `Bearer {{baerer token}}` | none | [T14_get-menu-sort-asc.js](scripts/tests/T14_get-menu-sort-asc.js) |  |
| 15 | `9d9e0e` | Sort descending | `GET {{BASE_URL}}/restaurants/{{restaurant_id}}/menu?sort_by=desc` | `Bearer {{baerer token}}` | none | [T15_get-menu-sort-desc.js](scripts/tests/T15_get-menu-sort-desc.js) |  |
| 16 | `a3aac3` | Negative price | `PATCH {{BASE_URL}}/menu-items/{{menu_item_id}}` | `Bearer {{baerer token}}` | [T16_patch-menu-item-negative-price.json](bodies/T16_patch-menu-item-negative-price.json) | [T16_patch-menu-item-negative-price.js](scripts/tests/T16_patch-menu-item-negative-price.js) |  |
| 17 | `28996f` | Negative stockQuantity | `PATCH {{BASE_URL}}/menu-items/{{menu_item_id}}` | `Bearer {{baerer token}}` | [T17_patch-menu-item-negative-stock.json](bodies/T17_patch-menu-item-negative-stock.json) | [T17_patch-menu-item-negative-stock.js](scripts/tests/T17_patch-menu-item-negative-stock.js) |  |
| 18 | `905def` | No token is rejected | `PATCH {{BASE_URL}}/menu-items/{{menu_item_id}}` | none | [T18_patch-menu-item-no-token.json](bodies/T18_patch-menu-item-no-token.json) | [T18_patch-menu-item-no-token.js](scripts/tests/T18_patch-menu-item-no-token.js) |  |
| 19 | `bfbae2` | Malformed menu item ID | `PATCH {{BASE_URL}}/menu-items/invalid-id-999` | `Bearer {{baerer token}}` | [T19_patch-menu-item-malformed-id.json](bodies/T19_patch-menu-item-malformed-id.json) | [T19_patch-menu-item-malformed-id.js](scripts/tests/T19_patch-menu-item-malformed-id.js) |  |
| 20 | `66862c` | Customer cannot edit the menu | `PATCH {{BASE_URL}}/menu-items/{{menu_item_id}}` | `Bearer {{customer_token}}` | [T20_patch-menu-item-customer-token.json](bodies/T20_patch-menu-item-customer-token.json) | [T20_patch-menu-item-customer-token.js](scripts/tests/T20_patch-menu-item-customer-token.js) | In my run the customer token was pasted into the request by hand |
| 21 | `59c432` | E-mail without a domain | `POST {{BASE_URL}}/auth/register` | none | [T21_register-invalid-email.json](bodies/T21_register-invalid-email.json) | [T21_register-invalid-email.js](scripts/tests/T21_register-invalid-email.js) |  |
| 22 | `TODO-D6` | Password shorter than 6 characters | `POST {{BASE_URL}}/auth/register` | none | [T22_register-short-password.json](bodies/T22_register-short-password.json) | [T22_register-short-password.js](scripts/tests/T22_register-short-password.js) |  |
| 23 | `255d14` | Response must not contain passwordHash (status is fine, body check fails) | `PATCH {{BASE_URL}}/orders/{{order_id}}/status` | `Bearer {{baerer token}}` | [T23_order-status-no-password-hash.json](bodies/T23_order-status-no-password-hash.json) | [T23_order-status-no-password-hash.js](scripts/tests/T23_order-status-no-password-hash.js) | Run as the restaurant owner, on an order in placed status |
| 24 | `804654` | No token is rejected | `POST {{BASE_URL}}/orders` | none | [T24_post-order-no-token.json](bodies/T24_post-order-no-token.json) | [T24_post-order-no-token.js](scripts/tests/T24_post-order-no-token.js) |  |
| 25 | `d30b58` | Missing items | `POST {{BASE_URL}}/orders` | Bearer token of the ordering account | [T25_post-order-missing-items.json](bodies/T25_post-order-missing-items.json) | [T25_post-order-missing-items.js](scripts/tests/T25_post-order-missing-items.js) | See C1 in the report about which account placed orders |
| 26 | `0db76e` | Cancel from placed is free | `PATCH {{BASE_URL}}/orders/{{order_id}}/cancel` | Bearer token of the account that placed the order | [T26_cancel-order-from-placed.json](bodies/T26_cancel-order-from-placed.json) | [T26_cancel-order-from-placed.js](scripts/tests/T26_cancel-order-from-placed.js) |  |

## Exploratory requests (observations)

Run to check behaviour the documentation does not spell out. See section 3.5 of the report.

| **Ref** | **Method and URL** | **Auth** | **Body** | **Result** |
|---|---|---|---|---|
| O2 | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [O2_price-zero.json](bodies/O2_price-zero.json) | price 0 accepted with 201 |
| O3 | `POST {{BASE_URL}}/restaurants/{{restaurant_id}}/menu` | `Bearer {{baerer token}}` | [O3_duplicate-name.json](bodies/O3_duplicate-name.json) | Same name as an existing item, accepted with 201 |
| O4 | `PATCH {{BASE_URL}}/menu-items/{{menu_item_id}}` | `Bearer {{baerer token}}` | [O4_patch-price.json](bodies/O4_patch-price.json) | 200, response wrapped in menuItems |
| O4 | `PATCH {{BASE_URL}}/menu-items/{{menu_item_id}}` | `Bearer {{baerer token}}` | [O4_patch-stock.json](bodies/O4_patch-stock.json) | 200, response wrapped in menuItems |
| O4 | `PATCH {{BASE_URL}}/menu-items/{{menu_item_id}}` | `Bearer {{baerer token}}` | [O4_patch-availability.json](bodies/O4_patch-availability.json) | 200, response wrapped in menuItems |
| O5 | `POST {{BASE_URL}}/orders` | Bearer token of the ordering account | [O5_order-malformed-restaurant-id.json](bodies/O5_order-malformed-restaurant-id.json) | 400, restaurantId must be a valid id |

Observation O4 also applies to the place order request (S9), whose response comes wrapped in an `orders` array.
