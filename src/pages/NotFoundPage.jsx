import React from "react";
import { Link, useLocation } from "react-router-dom";

function NotFoundPage() {
  const location = useLocation();

  return (
    <div className="not-found-container">
      <div className="not-found-card">
        <div className="not-found-icon" aria-hidden="true">🏥🔍</div>
        <span className="not-found-code">404</span>
        <h2>Page Not Found</h2>
        <p className="not-found-desc">
          We could not find any hospital record, patient module, or route matching:
          <br />
          <code className="invalid-path">{location.pathname}</code>
        </p>

        <p className="not-found-hint">
          The link may have expired, or the URL might have been typed incorrectly.
          Please use one of the navigation shortcuts below to return to the active system.
        </p>

        <div className="not-found-actions">
          <Link to="/dashboard" className="primary-button">
            📊 Hospital Dashboard
          </Link>
          <Link to="/" className="secondary-button">
            🏥 Project Overview
          </Link>
          <Link to="/patients" className="outline-button">
            👥 Patient Directory
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
