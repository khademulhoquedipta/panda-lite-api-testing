// T12 | filter_value without filter_field | GET /restaurants/:id/menu
// Expected: 400, actual in my run: 400 (PASS)
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Error message is: filter_field is required when filter_value is provided", function () {
    pm.expect(pm.response.json().error).to.eql("filter_field is required when filter_value is provided");
});
