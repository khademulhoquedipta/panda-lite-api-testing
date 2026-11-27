// T01 | Valid request returns the menu | GET /restaurants/:id/menu
// Expected: 200, actual in my run: 200 (PASS)
pm.test("Status 200", function () {
    pm.response.to.have.status(200);
});
pm.test("Response has a menuItems array", function () {
    var json = pm.response.json();
    pm.expect(json).to.have.property("menuItems");
    pm.expect(json.menuItems).to.be.an("array");
});
pm.test("Menu item has the documented fields", function () {
    var item = pm.response.json().menuItems[0];
    ["id", "name", "price", "stockQuantity", "isAvailable"].forEach(function (key) {
        pm.expect(item).to.have.property(key);
    });
});
