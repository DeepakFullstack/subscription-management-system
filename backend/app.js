const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const authRoutes = require("./src/routes/auth.routes");
const planRoutes = require("./src/routes/plan.routes");
const subscriptionRoutes = require("./src/routes/subscription.routes");
const paymentRoutes = require("./src/routes/payment.routes");
const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/payments", paymentRoutes);

// Root API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Subscription Management API is running",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

module.exports = app;
