// T17 | Negative stockQuantity | PATCH /menu-items/:id
// Expected: 400, actual in my run: 500 (FAIL)
// Fails today: D4
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Error message is: price and stockQuantity must be non-negative", function () {
    pm.expect(pm.response.json().error).to.eql("price and stockQuantity must be non-negative");
});
