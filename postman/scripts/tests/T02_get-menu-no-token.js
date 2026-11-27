// T02 | No token is rejected | GET /restaurants/:id/menu
// Expected: 401, actual in my run: 401 (PASS)
pm.test("Status 401", function () {
    pm.response.to.have.status(401);
});
pm.test("Error message is: Missing token", function () {
    pm.expect(pm.response.json().error).to.eql("Missing token");
});
