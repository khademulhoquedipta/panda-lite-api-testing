// T05 | Missing price | POST /restaurants/:id/menu
// Expected: 400, actual in my run: 400 (PASS)
pm.test("Status 400", function () {
    pm.response.to.have.status(400);
});
pm.test("Error message is: name and price are required", function () {
    pm.expect(pm.response.json().error).to.eql("name and price are required");
});
