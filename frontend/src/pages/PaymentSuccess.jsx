import { useLocation, useNavigate } from "react-router-dom";

function PaymentSuccess() {
  const location = useLocation();
  const navigate = useNavigate();

  const payment = location.state;

  if (!payment || payment.paymentStatus !== "success") {
    return (
      <div className="checkout-page">
        <h2>Payment status unavailable</h2>
        <p>Please check your subscription dashboard.</p>
        <button onClick={() => navigate("/dashboard")}>Go to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-card">
        <h2>Payment Successful!</h2>

        <p>Your payment has been verified successfully.</p>

        <p>
          <strong>Subscription ID:</strong> {payment.subscriptionId}
        </p>

        <p>
          <strong>Payment Status:</strong> {payment.paymentStatus}
        </p>

        <p>
          <strong>Subscription Status:</strong> {payment.subscriptionStatus}
        </p>

        <button onClick={() => navigate("/dashboard")}>Go to Dashboard</button>
      </div>
    </div>
  );
}

export default PaymentSuccess;
