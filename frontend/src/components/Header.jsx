import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";

import { logout } from "../redux/authSlice";
import { persistor } from "../redux/store";

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const handleLogout = async () => {
    dispatch(logout());

    sessionStorage.removeItem("pendingPlanId");

    await persistor.purge();

    navigate("/login", { replace: true });
  };

  return (
    <header className="app-header">
      <Link to="/" className="logo">
        Subscription App
      </Link>

      <nav>
        <Link to="/plans">Plans</Link>

        {isAuthenticated ? (
          <>
            <Link to="/dashboard">Dashboard</Link>

            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>
    </header>
  );
}

export default Header;
