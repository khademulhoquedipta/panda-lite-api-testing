// T13 | Invalid sort_by value | GET /restaurants/:id/menu
// Expected: 400, actual in my run: 400 (PASS)
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Error message is: sort_by must be either 'asc' or 'desc'", function () {
    pm.expect(pm.response.json().error).to.eql("sort_by must be either 'asc' or 'desc'");
});
