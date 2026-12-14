import React from "react";
import { Navigate, Link, useLocation } from "react-router-dom";
import useAuth from "../context/useAuth";

export function getHomeRouteForRole(role) {
  if (role === "Doctor") return "/doctor";
  if (role === "Patient") return "/patient";
  if (role === "Receptionist") return "/dashboard";
  return "/login";
}

function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, authChecked, role } = useAuth();
  const location = useLocation();

  if (!authChecked) {
    return (
      <div className="empty-state">
        <span className="spinner-icon" aria-hidden="true">⏳</span>
        <p>Verifying session with backend server...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          requiredRole: allowedRoles?.[0] || null
        }}
      />
    );
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const homeRoute = getHomeRouteForRole(role);
    return (
      <section className="not-found-container" aria-labelledby="access-denied-title">
        <div className="not-found-card" role="alert">
          <div className="not-found-icon" aria-hidden="true">🔒</div>
          <span className="not-found-code">403</span>
          <h1 id="access-denied-title">Access Restricted</h1>
          <p className="not-found-desc">
            Your current role (<strong>{role}</strong>) does not have permission to access{" "}
            <code className="invalid-path">{location.pathname}</code>.
          </p>
          <p className="not-found-hint">
            Required role: <strong>{allowedRoles.join(" or ")}</strong>. Please return to your authorized portal or switch roles.
          </p>
          <div className="not-found-actions">
            <Link to={homeRoute} className="primary-button">
              Return to My Portal
            </Link>
            <Link to="/login" className="secondary-button">
              🔐 Switch Role
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return children;
}

export default ProtectedRoute;
