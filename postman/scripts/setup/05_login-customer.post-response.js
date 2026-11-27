var response = pm.response.json();
pm.environment.set("customer_token", response.token);
