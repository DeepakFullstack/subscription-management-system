const pool = require("../config/database");

async function createCheckout(userId, planId) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Verify that the plan exists and is active
    const [plans] = await connection.execute(
      `SELECT id, name, price, currency, billing_interval,
              billing_interval_count
       FROM plans
       WHERE id = ? AND is_active = 1`,
      [planId],
    );

    if (plans.length === 0) {
      const error = new Error("Selected plan is unavailable");
      error.statusCode = 404;
      throw error;
    }

    const plan = plans[0];

    // 2. Create a pending subscription
    const [result] = await connection.execute(
      `INSERT INTO subscriptions
       (user_id, plan_id, status, cancel_at_period_end)
       VALUES (?, ?, 'pending', 0)`,
      [userId, planId],
    );

    await connection.commit();

    return {
      subscriptionId: result.insertId,
      plan: {
        id: plan.id,
        name: plan.name,
        price: plan.price,
        currency: plan.currency,
        billingInterval: plan.billing_interval,
        billingIntervalCount: plan.billing_interval_count,
      },
      status: "pending",
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getMySubscriptions(userId) {
  const [subscriptions] = await pool.execute(
    `SELECT
        s.id AS subscription_id,
        s.status,
        s.start_date,
        s.end_date,
        s.cancel_at_period_end,
        s.created_at,

        p.id AS plan_id,
        p.name AS plan_name,
        p.description,
        p.price,
        p.currency,
        p.billing_interval,
        p.billing_interval_count,

        (
          SELECT pay.status
          FROM payments pay
          WHERE pay.subscription_id = s.id
          ORDER BY pay.id DESC
          LIMIT 1
        ) AS payment_status,

        (
          SELECT pay.transaction_id
          FROM payments pay
          WHERE pay.subscription_id = s.id
          ORDER BY pay.id DESC
          LIMIT 1
        ) AS transaction_id

     FROM subscriptions s

     INNER JOIN plans p ON p.id = s.plan_id

     WHERE s.user_id = ?

     ORDER BY s.created_at DESC`,
    [userId],
  );

  return subscriptions;
}

async function getSubscriptionById(userId, subscriptionId) {
  const [subscriptions] = await pool.execute(
    `SELECT
        s.id AS subscription_id,
        s.status,
        s.start_date,
        s.end_date,
        s.cancel_at_period_end,
        s.canceled_at,
        p.id AS plan_id,
        p.name AS plan_name,
        p.description,
        p.price,
        p.currency,
        p.billing_interval,
        p.billing_interval_count
     FROM subscriptions s
     INNER JOIN plans p ON p.id = s.plan_id
     WHERE s.id = ? AND s.user_id = ?
     LIMIT 1`,
    [subscriptionId, userId],
  );

  if (subscriptions.length === 0) {
    const error = new Error("Subscription not found");
    error.statusCode = 404;
    throw error;
  }

  return subscriptions[0];
}

module.exports = { createCheckout, getMySubscriptions, getSubscriptionById };
