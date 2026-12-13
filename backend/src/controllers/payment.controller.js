const paymentService = require("../services/payment.service");

async function createOrder(req, res, next) {
  try {
    const { subscriptionId } = req.validatedBody;

    const result = await paymentService.createPaymentOrder(
      req.user.id,
      subscriptionId,
    );

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function verifyPayment(req, res, next) {
  try {
    const result = await paymentService.verifyPayment(
      req.user.id,
      req.validatedBody,
    );

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { createOrder, verifyPayment };
