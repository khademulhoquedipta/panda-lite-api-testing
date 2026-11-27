// T03 | Malformed restaurant ID | GET /restaurants/:id/menu
// Expected: 404, actual in my run: 500 (FAIL)
// Fails today: D1
pm.test("Status 404", function () {
    pm.response.to.have.status(404);
});
pm.test("Error message is: Restaurant not found", function () {
    pm.expect(pm.response.json().error).to.eql("Restaurant not found");
});
