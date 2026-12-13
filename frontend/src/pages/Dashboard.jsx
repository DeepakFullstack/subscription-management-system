import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getMySubscriptions } from "../services/dashboardService";
import "./Dashboard.css";

function formatDate(date) {
  if (!date) return "Not started";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getRemainingDays(endDate) {
  if (!endDate) return 0;

  const end = new Date(endDate);
  const today = new Date();

  end.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return Math.max(0, Math.ceil((end - today) / (1000 * 60 * 60 * 24)));
}

function Dashboard() {
  const {
    data: subscriptions = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["mySubscriptions"],
    queryFn: getMySubscriptions,
  });

  if (isLoading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  if (isError) {
    return (
      <div className="dashboard-error">
        <h3>Unable to load dashboard</h3>
        <p>{error.message || "Something went wrong."}</p>
        <button onClick={() => refetch()}>Try Again</button>
      </div>
    );
  }

  const activeSubscriptions = subscriptions.filter(
    (item) => item.status === "active",
  );

  const totalSubscriptions = subscriptions.length;

  const currentSubscription = activeSubscriptions
    .slice()
    .sort((a, b) => new Date(b.end_date || 0) - new Date(a.end_date || 0))[0];

  const totalPayments = subscriptions.filter(
    (item) => item.payment_status === "success",
  ).length;

  const totalPaid = subscriptions.reduce((total, item) => {
    return item.payment_status === "success"
      ? total + Number(item.price || 0)
      : total;
  }, 0);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Customer Dashboard</h1>
          <p>Manage your subscriptions and payments.</p>
        </div>

        <Link to="/plans" className="dashboard-primary-btn">
          Explore Plans
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <span>Total Subscriptions</span>
          <h2>{totalSubscriptions}</h2>
        </div>

        <div className="stat-card">
          <span>Active Subscriptions</span>
          <h2>{activeSubscriptions.length}</h2>
        </div>

        <div className="stat-card">
          <span>Successful Payments</span>
          <h2>{totalPayments}</h2>
        </div>

        <div className="stat-card">
          <span>Total Paid</span>
          <h2>
            ₹
            {totalPaid.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </h2>
        </div>
      </div>

      {/* Current Subscription */}
      <section className="dashboard-section">
        <h2>Current Subscription</h2>

        {currentSubscription ? (
          <div className="current-plan-card">
            <div className="plan-heading">
              <div>
                <h3>{currentSubscription.plan_name}</h3>
                <p>{currentSubscription.description}</p>
              </div>

              <span className="status-badge active">Active</span>
            </div>

            <div className="plan-details">
              <div>
                <span>Subscription ID</span>
                <strong>#{currentSubscription.subscription_id}</strong>
              </div>

              <div>
                <span>Plan Price</span>
                <strong>
                  {currentSubscription.currency}{" "}
                  {Number(currentSubscription.price).toFixed(2)}
                </strong>
              </div>

              <div>
                <span>Start Date</span>
                <strong>{formatDate(currentSubscription.start_date)}</strong>
              </div>

              <div>
                <span>Expiry Date</span>
                <strong>{formatDate(currentSubscription.end_date)}</strong>
              </div>

              <div>
                <span>Remaining Days</span>
                <strong>
                  {getRemainingDays(currentSubscription.end_date)} days
                </strong>
              </div>

              <div>
                <span>Payment Status</span>
                <strong className="success-text">
                  {currentSubscription.payment_status || "Pending"}
                </strong>
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <h3>No active subscription</h3>
            <p>You don't have an active plan currently.</p>
            <Link to="/plans" className="dashboard-primary-btn">
              Buy a Plan
            </Link>
          </div>
        )}
      </section>

      {/* Subscription History */}
      <section className="dashboard-section">
        <h2>Subscription History</h2>

        {subscriptions.length === 0 ? (
          <div className="empty-state">
            <p>No subscriptions found.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>Expiry Date</th>
                </tr>
              </thead>

              <tbody>
                {subscriptions.map((item) => (
                  <tr key={item.subscription_id}>
                    <td>#{item.subscription_id}</td>
                    <td>{item.plan_name}</td>
                    <td>
                      {item.currency} {Number(item.price).toFixed(2)}
                    </td>
                    <td>{item.payment_status || "Pending"}</td>
                    <td>
                      <span className={`status-badge ${item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{formatDate(item.start_date)}</td>
                    <td>{formatDate(item.end_date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
