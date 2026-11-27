// T23 | Response must not contain passwordHash (status is fine, body check fails) | PATCH /orders/:id/status
// Expected: 200, actual in my run: 200 (FAIL)
// Fails today: D7
pm.test("Status 200", function () {
    pm.response.to.have.status(200);
});
pm.test("passwordHash is never returned", function () {
    pm.expect(pm.response.text()).to.not.include("passwordHash");
});
