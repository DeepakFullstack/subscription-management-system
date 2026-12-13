import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import { createCheckout } from "../services/subscriptionService";
import { createPaymentOrder, verifyPayment } from "../services/paymentService";
import { loadRazorpay } from "../utils/loadRazorpay";

function Checkout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const planId = searchParams.get("planId");

  const user = useSelector((state) => state.auth.user);

  const [checkout, setCheckout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");

  // Create pending subscription
  useEffect(() => {
    if (!planId) {
      setError("Plan ID is missing.");
      setLoading(false);
      return;
    }

    const createSubscription = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await createCheckout(Number(planId));

        setCheckout(response.data);
      } catch (err) {
        console.error("Checkout error:", err);

        setError(
          err.response?.data?.message || "Unable to create subscription.",
        );
      } finally {
        setLoading(false);
      }
    };

    createSubscription();
  }, [planId]);

  // Start Razorpay payment
  const handlePayment = async () => {
    if (!checkout?.subscriptionId) {
      setError("Subscription ID is missing.");
      return;
    }

    try {
      setPaymentLoading(true);
      setError("");

      // Load Razorpay checkout script
      const isLoaded = await loadRazorpay();

      if (!isLoaded) {
        throw new Error("Unable to load Razorpay checkout.");
      }

      // Create Razorpay order from backend
      const order = await createPaymentOrder(checkout.subscriptionId);

      // Razorpay configuration
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Subscription Management",
        description: `${order.planName} Subscription`,
        order_id: order.razorpayOrderId,

        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },

        theme: {
          color: "#2563eb",
        },

        handler: async function (response) {
          try {
            setPaymentLoading(true);
            setError("");

            // Send Razorpay response to backend
            const result = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            // Only navigate after backend verification succeeds
            navigate("/payment-success", {
              replace: true,
              state: {
                subscriptionId:
                  result.subscriptionId || checkout.subscriptionId,
                paymentStatus: result.paymentStatus,
                subscriptionStatus: result.subscriptionStatus,
              },
            });
          } catch (error) {
            console.error("Payment verification error:", error);

            setError(
              error.response?.data?.message ||
                "Payment verification failed. Please contact support before retrying.",
            );
          } finally {
            setPaymentLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            console.log("Payment popup closed.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);

        setError(response.error?.description || "Payment failed.");
      });

      razorpay.open();
    } catch (err) {
      console.error("Payment initiation error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to initiate payment.",
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return <div className="checkout-page">Creating checkout...</div>;
  }

  if (error && !checkout) {
    return (
      <div className="checkout-page">
        <h2>Checkout Error</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/plans")}>Back to Plans</button>
      </div>
    );
  }

  if (!checkout) {
    return null;
  }

  const { subscriptionId, plan, status } = checkout;

  return (
    <div className="checkout-page">
      <div className="checkout-card">
        <h2>Subscription Checkout</h2>

        <h3>Checkout Created Successfully!</h3>

        <p>
          <strong>Subscription ID:</strong> {subscriptionId}
        </p>

        <p>
          <strong>Plan:</strong> {plan.name}
        </p>

        <p>
          <strong>Amount:</strong> {plan.currency}{" "}
          {Number(plan.price).toFixed(2)}
        </p>

        <p>
          <strong>Status:</strong> {status}
        </p>

        <p>Your subscription is pending payment.</p>

        {error && <p className="error-message">{error}</p>}

        <button type="button" onClick={handlePayment} disabled={paymentLoading}>
          {paymentLoading ? "Processing..." : "Pay Now"}
        </button>

        <button type="button" onClick={() => navigate("/plans")}>
          Back to Plans
        </button>
      </div>
    </div>
  );
}

export default Checkout;
