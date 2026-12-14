import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { selectHospitalStats } from "../redux/slices/hospitalSlice";
import { selectUser, selectRole, logout as logoutAction } from "../redux/slices/authSlice";

function Sidebar({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const stats = useSelector(selectHospitalStats);
  const user = useSelector(selectUser);
  const role = useSelector(selectRole);

  const logout = () => {
    dispatch(logoutAction());
    navigate("/login", { replace: true });
  };

  const navItems = [
    { to: "/", label: "Project Overview", icon: "🏥", end: true },
    { to: "/login", label: "Role Login Portal", icon: "🔐" },
    ...(!role || role === "Receptionist" ? [{ to: "/dashboard", label: "Hospital Dashboard", icon: "📊" }] : []),
    ...(role === "Doctor" ? [{ to: "/doctor", label: "My Doctor Queue", icon: "🩺" }] : []),
    ...(role === "Patient" ? [{ to: "/patient", label: "My Health Record", icon: "🧑‍🦱" }] : []),
    ...(!role || role === "Receptionist" || role === "Doctor"
      ? [{ to: "/patients", label: "Patient Directory", icon: "👥", badge: stats.totalPatients }]
      : []),
    ...(!role || role === "Receptionist"
      ? [{ to: "/patients/new", label: "Register Patient", icon: "➕" }]
      : []),
    { to: "/appointments", label: "Appointments", icon: "📅", badge: stats.pendingAppointments, badgeType: "warning" },
    ...(!role || role === "Receptionist" || role === "Patient"
      ? [{ to: "/appointments/new", label: "Book Appointment", icon: "🗓️" }]
      : []),
    { to: "/doctors", label: "Doctor Directory", icon: "👨‍⚕️", badge: stats.totalDoctors }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`} aria-label="Main Navigation">
        <div className="sidebar-brand">
          <div className="brand-header">
            <h2>🏥 MediCare</h2>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              ✕
            </button>
          </div>
          <span className="role-badge">
            {role ? `${role} Portal` : "Guest Access"}
          </span>
          <p className="sidebar-subtitle">
            {user ? user.name : "Please sign in"}
          </p>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span className="nav-text">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`nav-badge ${item.badgeType === "warning" ? "nav-badge-warning" : ""}`}>
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-auth-actions">
            {user ? (
              <div className="user-sidebar-row">
                <span className="user-sidebar-name">Signed in as <strong>{user.username}</strong></span>
                <button type="button" className="sidebar-signout-btn" onClick={logout}>
                  Sign Out
                </button>
              </div>
            ) : (
              <Link to="/login" className="primary-button btn-xs sidebar-login-cta" onClick={onClose}>
                🔐 Log In / Select Role
              </Link>
            )}
          </div>

          <div className="system-pill">
            <span className="live-dot" aria-hidden="true"></span>
            <span>API Server: 5000</span>
          </div>
          <small className="exam-date">Date: 26 Oct 2026</small>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
