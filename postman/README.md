# Postman files

- `Panda-Lite_API-Tests.postman_collection.json`: the exported collection. Put your export here, see "Export" below.
- `environment.template.json`: variable names with empty values. Import it, fill in your own values and do not commit the filled-in copy. `.gitignore` already blocks `postman/*.postman_environment.json`.
- `requests.md`: every request in one table (method, URL, auth, body, script).
- `bodies/`: the JSON body of every request that sends one.
- `scripts/setup/`: the setup chain scripts.
- `scripts/tests/`: one assertion script per test case, `T01` to `T26`, in the same order as the test case table in the report.

The exported collection is the source of truth. The scripts and bodies are readable copies, and the assertion wording may differ slightly from what is inside my Postman requests.

## Variables

| **Variable** | **Set by** | **Used for** |
|---|---|---|
| BASE_URL | you | API base URL (course sandbox, not published here) |
| X-STQA-KEY | you (secret) | Course key, sent in the X-STQA-Key header |
| restro_email | pre-request script of register as a restro | Unique owner e-mail for each run |
| restro_user_id | register as a restro | Id of the owner account |
| baerer token | log in as a restro | Bearer token (the spelling is kept as in the collection) |
| restaurant_id | restro | Restaurant under test |
| menu_item_id | menu | Menu item used by the PATCH tests |
| customer_token, rider_token | customer login and rider login requests | Tokens of the other roles |
| order_id | place order request | Order used by the order tests |

## Request order

1. `register as a restro` (the pre-request script creates a unique e-mail)
2. `log in as a restro` (saves the Bearer token)
3. `restro` (creates the restaurant)
4. `menu` (creates a menu item)
5. The test requests

## Export

1. In Postman, create a new empty collection and copy your own folder into it. Do not publish the shared team collection: it contains teammates' requests.
2. Export it as Collection v2.1 and save it in this folder as `Panda-Lite_API-Tests.postman_collection.json`.
3. Scrub it before committing. Search the file for JWT tokens with `grep -nE "eyJ[A-Za-z0-9_-]{10,}" postman/*.json` and for the first characters of your course key. Replace anything you find with `{{baerer token}}`, `{{customer_token}}` or `{{X-STQA-KEY}}`.
