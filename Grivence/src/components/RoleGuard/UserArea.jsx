import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/**
 * Wraps user (citizen) dashboard routes. Redirects ADMIN to /admin-dashboard.
 */
const UserArea = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="dashboard-route-loading">
        <div className="loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  if (user?.role === "ADMIN" && location.pathname !== "/admin-dashboard") {
    return <Navigate to="/admin-dashboard" replace />;
  }

  return <Outlet />;
};

export default UserArea;
