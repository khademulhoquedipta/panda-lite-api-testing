// T11 | Filter field not allowed | GET /restaurants/:id/menu
// Expected: 400, actual in my run: 400 (PASS)
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Error lists the allowed filter fields", function () {
    pm.expect(pm.response.json().error).to.include("filter_field must be one of");
});
