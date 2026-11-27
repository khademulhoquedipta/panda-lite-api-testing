// T10 | Filter by isAvailable=true | GET /restaurants/:id/menu
// Expected: 200, actual in my run: 200 (PASS)
pm.test("Status 200", function () {
    pm.response.to.have.status(200);
});
pm.test("Every returned item is available", function () {
    pm.response.json().menuItems.forEach(function (item) {
        pm.expect(item.isAvailable).to.eql(true);
    });
});
