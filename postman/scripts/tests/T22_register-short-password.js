// T22 | Password shorter than 6 characters | POST /auth/register
// Expected: 400, actual in my run: 201 (FAIL)
// Fails today: D6
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Error message is: Password must be at least 6 characters long", function () {
    pm.expect(pm.response.json().error).to.eql("Password must be at least 6 characters long");
});
