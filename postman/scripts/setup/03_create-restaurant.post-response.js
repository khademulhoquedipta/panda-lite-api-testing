var response = pm.response.json();
if (response.id) {
    pm.environment.set("restaurant_id", response.id);
}
pm.test("Create restaurant returns 201", function () {
    pm.response.to.have.status(201);
});
