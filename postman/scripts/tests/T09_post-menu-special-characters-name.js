// T09 | Special characters in item name | POST /restaurants/:id/menu
// Expected: 201, actual in my run: 201 (PASS)
// Observation O1: the API doc has no rule on item names, so acceptance is the expected result.
pm.test("Status 201", function () {
    pm.response.to.have.status(201);
});
pm.test("Name is stored as sent", function () {
    pm.expect(pm.response.json().name).to.eql("xzw12#");
});
