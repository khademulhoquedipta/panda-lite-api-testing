// T20 | Customer cannot edit the menu | PATCH /menu-items/:id
// Expected: 403, actual in my run: 403 (PASS)
pm.test("Status 403", function () {
    pm.response.to.have.status(403);
});
pm.test("Error message is: Only the restaurant owner can manage the menu", function () {
    pm.expect(pm.response.json().error).to.eql("Only the restaurant owner can manage the menu");
});
