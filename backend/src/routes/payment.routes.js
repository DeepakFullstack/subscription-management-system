const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/payment.controller");
const validate = require("../middlewares/validate.middleware");
const { authenticate } = require("../middlewares/auth.middleware");
const { createOrderSchema } = require("../validations/payment.validation");
const { verifyPaymentSchema } = require("../validations/payment.validation");

router.post(
  "/create-order",
  authenticate,
  (req, res, next) => {
    console.log("Payment request body:", req.body);
    next();
  },
  validate(createOrderSchema),
  paymentController.createOrder,
);

router.post(
  "/verify",
  authenticate,
  validate(verifyPaymentSchema),
  paymentController.verifyPayment,
);

module.exports = router;
