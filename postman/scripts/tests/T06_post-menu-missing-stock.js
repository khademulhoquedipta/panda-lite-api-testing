// T06 | Missing stockQuantity | POST /restaurants/:id/menu
// Expected: 201, actual in my run: 201 (PASS)
pm.test("Status 201", function () {
    pm.response.to.have.status(201);
});
pm.test("stockQuantity defaults to 0", function () {
    pm.expect(pm.response.json().stockQuantity).to.eql(0);
});
pm.test("isAvailable is false when stock is 0", function () {
    pm.expect(pm.response.json().isAvailable).to.eql(false);
});
