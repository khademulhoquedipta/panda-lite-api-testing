// T21 | E-mail without a domain | POST /auth/register
// Expected: 400, actual in my run: 201 (FAIL)
// Fails today: D5
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Response contains an error message", function () {
    pm.expect(pm.response.json()).to.have.property("error");
});
