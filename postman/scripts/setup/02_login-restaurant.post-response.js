var response = pm.response.json();
if (response.token) {
    pm.environment.set("baerer token", response.token);
}
pm.test("Login returns 200", function () {
    pm.response.to.have.status(200);
});
