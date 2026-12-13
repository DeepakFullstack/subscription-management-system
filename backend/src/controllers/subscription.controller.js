const subscriptionService = require("../services/subscription.service");

async function createCheckout(req, res, next) {
  try {
    const { planId } = req.validatedBody;

    // User ID comes from the verified JWT, not React
    const result = await subscriptionService.createCheckout(
      req.user.id,
      planId,
    );

    return res.status(201).json({
      success: true,
      message: "Checkout created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getMySubscriptions(req, res, next) {
  try {
    const subscriptions = await subscriptionService.getMySubscriptions(
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      message: "Subscriptions fetched successfully",
      data: {
        subscriptions,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getSubscriptionById(req, res, next) {
  try {
    const subscription = await subscriptionService.getSubscriptionById(
      req.user.id,
      req.params.id,
    );

    return res.status(200).json({
      success: true,
      message: "Subscription details fetched successfully",
      data: { subscription },
    });
  } catch (error) {
    next(error);
  }
}
module.exports = { createCheckout, getMySubscriptions, getSubscriptionById };
