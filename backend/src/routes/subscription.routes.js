const express = require("express");
const router = express.Router();
const { authenticate } = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const subscriptionController = require("../controllers/subscription.controller");
const { checkoutSchema } = require("../validations/subscription.validation");

// Create checkout
router.post(
  "/checkout",
  authenticate,
  validate(checkoutSchema),
  subscriptionController.createCheckout,
);

// Get logged-in user's subscriptions
router.get("/my", authenticate, subscriptionController.getMySubscriptions);

// Get subscription details by ID
router.get("/:id", authenticate, subscriptionController.getSubscriptionById);

module.exports = router;
