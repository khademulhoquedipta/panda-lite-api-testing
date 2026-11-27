// T26 | Cancel from placed is free | PATCH /orders/:id/cancel
// Expected: 200, actual in my run: 200 (PASS)
pm.test("Status 200", function () {
    pm.response.to.have.status(200);
});
pm.test("Order status is cancelled", function () {
    pm.expect(pm.response.json().status).to.eql("cancelled");
});
pm.test("Cancelling from placed is free", function () {
    pm.expect(pm.response.json().cancellationFee).to.eql(0);
});
