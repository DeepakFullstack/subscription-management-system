const express = require("express");

const router = express.Router();

const subscriptionController = require("../controllers/subscription.controller");
const validate = require("../middlewares/validate.middleware");
const { authenticate } = require("../middlewares/auth.middleware");
const { checkoutSchema } = require("../validations/subscription.validation");

// Login required
router.post(
  "/checkout",
  authenticate,
  validate(checkoutSchema),
  subscriptionController.createCheckout,
);

router.get("/my", authenticate, subscriptionController.getMySubscriptions);
router.get("/:id", authenticate, subscriptionController.getSubscriptionById);

module.exports = router;
