// T25 | Missing items | POST /orders
// Expected: 400, actual in my run: 400 (PASS)
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Error message is: restaurantId and at least one item are required", function () {
    pm.expect(pm.response.json().error).to.eql("restaurantId and at least one item are required");
});
