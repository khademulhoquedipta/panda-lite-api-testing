var response = pm.response.json();
if (response.id) {
    pm.environment.set("menu_item_id", response.id);
}
pm.test("Create menu item returns 201", function () {
    pm.response.to.have.status(201);
});
