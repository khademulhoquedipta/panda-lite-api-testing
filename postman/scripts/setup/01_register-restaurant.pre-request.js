// Unique e-mail for every run, so the suite can start from an empty database.
var timestamp = new Date().getTime();
pm.environment.set("restro_email", "restro." + timestamp + "@test.com");
