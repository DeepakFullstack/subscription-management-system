const pool = require("../config/database");

async function getActivePlans() {
  const [plans] = await pool.execute(
    `SELECT
       id,
       name,
       description,
       price,
       currency,
       billing_interval,
       billing_interval_count,
       features
     FROM plans
     WHERE is_active = 1
     ORDER BY price ASC`,
  );

  return plans.map((plan) => ({
    ...plan,
    features:
      typeof plan.features === "string"
        ? JSON.parse(plan.features)
        : plan.features,
  }));
}

module.exports = {
  getActivePlans,
};
