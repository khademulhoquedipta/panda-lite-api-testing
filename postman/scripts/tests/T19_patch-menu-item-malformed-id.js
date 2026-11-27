// T19 | Malformed menu item ID | PATCH /menu-items/:id
// Expected: 404, actual in my run: 500 (FAIL)
// Fails today: D2
pm.test("Status 404", function () {
    pm.response.to.have.status(404);
});
pm.test("Error message is: Menu item not found", function () {
    pm.expect(pm.response.json().error).to.eql("Menu item not found");
});
