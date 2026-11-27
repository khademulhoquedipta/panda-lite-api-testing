var response = pm.response.json();
if (response.id) {
    pm.environment.set("restro_user_id", response.id);
}
pm.test("Register restaurant owner returns 201", function () {
    pm.response.to.have.status(201);
});
