// The sandbox wraps the order in an orders array (see observation O4 in the report).
var response = pm.response.json();
if (response.orders) {
    pm.environment.set("order_id", response.orders[0].id);
} else {
    pm.environment.set("order_id", response.id);
}
