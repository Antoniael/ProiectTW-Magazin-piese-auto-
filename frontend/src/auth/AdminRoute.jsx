import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

// Înconjoară rutele de gestiune: nelogat → login; cumpărător → catalog
export default function AdminRoute() {
  const { user, isAdmin, verificare } = useAuth();
  const location = useLocation();

  if (verificare) {
    return (
      <div className="container page">
        <p className="info">Se verifică sesiunea...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
