var response = pm.response.json();
pm.environment.set("rider_token", response.token);
