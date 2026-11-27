// T15 | Sort descending | GET /restaurants/:id/menu
// Expected: 200, actual in my run: 200 (PASS)
pm.test("Status 200", function () {
    pm.response.to.have.status(200);
});
pm.test("Items are sorted by createdAt, newest first", function () {
    var items = pm.response.json().menuItems;
    for (var i = 0; i < items.length - 1; i++) {
        pm.expect(new Date(items[i].createdAt).getTime())
            .to.be.at.least(new Date(items[i + 1].createdAt).getTime());
    }
});
