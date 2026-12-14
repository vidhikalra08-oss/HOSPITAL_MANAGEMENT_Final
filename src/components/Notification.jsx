import React from "react";
import useHospital from "../context/useHospital";

function Notification() {
  const { notification, clearNotification } = useHospital();

  if (!notification) return null;

  const isError = notification.type === "error";
  const isInfo = notification.type === "info";

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`app-notification ${
        isError ? "notification-error" : isInfo ? "notification-info" : "notification-success"
      }`}
    >
      <div className="notification-content">
        <span className="notification-icon" aria-hidden="true">
          {isError ? "⚠️" : isInfo ? "ℹ️" : "✅"}
        </span>
        <span className="notification-text">{notification.message}</span>
      </div>
      <button
        type="button"
        className="notification-close"
        onClick={clearNotification}
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}

export default Notification;
