# Evidence

Cropped Postman screenshots that back the defects and observations in the report. Browser chrome and the desktop taskbar are removed, and password hash values are masked.

| **File** | **What it shows** | **Ref** |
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
