// T08 | Negative stockQuantity | POST /restaurants/:id/menu
// Expected: 400, actual in my run: 400 (PASS)
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Error message is: price and stockQuantity must be non-negative", function () {
    pm.expect(pm.response.json().error).to.eql("price and stockQuantity must be non-negative");
});
