import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";

import { getPlans } from "../services/planService";

function Plans() {
  const navigate = useNavigate();

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const {
    data: plans = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["plans"],
    queryFn: getPlans,
  });

  const handleBuyNow = (plan) => {
    if (isAuthenticated) {
      navigate(`/checkout?planId=${plan.id}`);
    } else {
      sessionStorage.setItem("pendingPlanId", String(plan.id));

      navigate("/login");
    }
  };

  if (isLoading) {
    return <p>Loading subscription plans...</p>;
  }

  if (isError) {
    return (
      <p>
        {error?.response?.data?.message || "Unable to load subscription plans."}
      </p>
    );
  }

  return (
    <div className="plans-page">
      <div className="plans-heading">
        <h1>Choose Your Subscription Plan</h1>
        <p>Select the plan that best suits your needs.</p>
      </div>

      <div className="plans-container">
        {plans.map((plan) => (
          <div key={plan.id} className="plan-card">
            <h2>{plan.name}</h2>

            <p className="plan-description">{plan.description}</p>

            <div className="plan-price">
              <span>₹{Number(plan.price).toFixed(2)}</span>

              <small>/ {plan.billing_interval}</small>
            </div>

            <ul className="plan-features">
              {plan.features?.map((feature, index) => (
                <li key={index}>
                  <span>✓</span> {feature}
                </li>
              ))}
            </ul>

            <button type="button" onClick={() => handleBuyNow(plan)}>
              Buy Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Plans;
