const crypto = require("crypto");

const pool = require("../config/database");
const razorpay = require("../config/razorpay");

async function createPaymentOrder(userId, subscriptionId) {
  // 1. Find pending subscription belonging to this user
  const [subscriptions] = await pool.execute(
    `SELECT
       s.id AS subscription_id,
       s.status AS subscription_status,
       p.name AS plan_name,
       p.price,
       p.currency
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

  const subscription = subscriptions[0];

  if (subscription.subscription_status !== "pending") {
    const error = new Error("Subscription is not pending");
    error.statusCode = 400;
    throw error;
  }

  // 2. Validate amount and currency
  if (subscription.currency !== "INR") {
    const error = new Error("Only INR payments are supported");
    error.statusCode = 400;
    throw error;
  }

  const amountInPaise = Math.round(Number(subscription.price) * 100);

  if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
    const error = new Error("Invalid subscription amount");
    error.statusCode = 400;
    throw error;
  }

  // 3. Create Razorpay order
  const razorpayOrder = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt: `subscription_${subscriptionId}_${Date.now()}`,
    notes: {
      subscriptionId: String(subscriptionId),
      userId: String(userId),
      planName: subscription.plan_name,
    },
  });

  // 4. Save payment record in MySQL
  const [result] = await pool.execute(
    `INSERT INTO payments
      (subscription_id, amount, currency, payment_provider,
       gateway_order_id, status)
     VALUES (?, ?, ?, ?, ?, 'pending')`,
    [
      subscriptionId,
      subscription.price,
      subscription.currency,
      "razorpay",
      razorpayOrder.id,
    ],
  );

  // 5. Return safe information to frontend
  return {
    paymentId: result.insertId,
    subscriptionId,
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    planName: subscription.plan_name,
  };
}
async function verifyPayment(userId, paymentData) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    paymentData;

  // 1. Verify Razorpay signature
  const generatedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const receivedBuffer = Buffer.from(razorpay_signature, "hex");
  const generatedBuffer = Buffer.from(generatedSignature, "hex");

  if (
    receivedBuffer.length !== generatedBuffer.length ||
    !crypto.timingSafeEqual(receivedBuffer, generatedBuffer)
  ) {
    const error = new Error("Invalid payment signature");
    error.statusCode = 400;
    throw error;
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 2. Find payment and verify ownership
    const [payments] = await connection.execute(
      `SELECT
         pay.id,
         pay.subscription_id,
         pay.status,
         pay.transaction_id,
         s.user_id,
         s.status AS subscription_status,
         p.billing_interval,
         p.billing_interval_count
       FROM payments pay
       INNER JOIN subscriptions s ON s.id = pay.subscription_id
       INNER JOIN plans p ON p.id = s.plan_id
       WHERE pay.gateway_order_id = ?
         AND pay.payment_provider = 'razorpay'
         AND s.user_id = ?
       LIMIT 1
       FOR UPDATE`,
      [razorpay_order_id, userId],
    );

    if (payments.length === 0) {
      const error = new Error("Payment order not found");
      error.statusCode = 404;
      throw error;
    }

    const payment = payments[0];

    // 3. Prevent duplicate processing
    if (payment.status === "success") {
      await connection.commit();

      return {
        paymentStatus: "success",
        subscriptionStatus: payment.subscription_status,
        message: "Payment already verified",
      };
    }

    if (payment.status !== "pending") {
      const error = new Error("Payment is not pending");
      error.statusCode = 400;
      throw error;
    }

    // 4. Calculate subscription period
    const startDate = new Date();
    const endDate = new Date(startDate);

    const intervalCount = Number(payment.billing_interval_count || 1);

    if (payment.billing_interval === "monthly") {
      endDate.setMonth(endDate.getMonth() + intervalCount);
    } else if (payment.billing_interval === "yearly") {
      endDate.setFullYear(endDate.getFullYear() + intervalCount);
    } else {
      const error = new Error("Unsupported billing interval");
      error.statusCode = 400;
      throw error;
    }

    // 5. Update payment status
    await connection.execute(
      `UPDATE payments
       SET status = 'success',
           transaction_id = ?,
           paid_at = NOW()
       WHERE id = ?`,
      [razorpay_payment_id, payment.id],
    );

    // 6. Activate subscription
    await connection.execute(
      `UPDATE subscriptions
       SET status = 'active',
           start_date = ?,
           end_date = ?
       WHERE id = ? AND user_id = ?`,
      [startDate, endDate, payment.subscription_id, userId],
    );

    await connection.commit();

    return {
      paymentStatus: "success",
      subscriptionStatus: "active",
      subscriptionId: payment.subscription_id,
      message: "Payment verified and subscription activated",
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
module.exports = { createPaymentOrder, verifyPayment };
