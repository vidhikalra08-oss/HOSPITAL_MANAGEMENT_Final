import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import useAuth from "../context/useAuth";
import useHospital from "../context/useHospital";
import { getHomeRouteForRole } from "../components/ProtectedRoute";

function LoginPage() {
  const { login, register, authLoading, user, logout } = useAuth();
  const { showNotification } = useHospital();
  const navigate = useNavigate();
  const location = useLocation();

  const initialRole = location.state?.requiredRole || "Receptionist";

  // Active mode: "login" or "register"
  const [authMode, setAuthMode] = useState("login");

  // Active role tab: "Receptionist", "Doctor", or "Patient"
  const [selectedRole, setSelectedRole] = useState(initialRole);

  // Login form input state
  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });

  // Registration form input state
  const [regData, setRegData] = useState({
    name: "",
    username: "",
    password: "",
    email: "",
    phone: "",
    department: "General Medicine"
  });

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  function handleRoleSelect(role) {
    setSelectedRole(role);
    setFormError("");
    setFormSuccess("");
    if (authMode === "login") {
      // Pre-fill sample credentials for examiner convenience
      if (role === "Receptionist") {
        setFormData({ username: "receptionist", password: "admin123" });
      } else if (role === "Doctor") {
        setFormData({ username: "dr.mehta", password: "doctor123" });
      } else if (role === "Patient") {
        setFormData({ username: "aarav", password: "patient123" });
      }
    }
  }

  function handleModeSwitch(nextMode) {
    setAuthMode(nextMode);
    setFormError("");
    setFormSuccess("");
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormError("");
  }

  function handleRegChange(e) {
    const { name, value } = e.target;
    setRegData((prev) => ({ ...prev, [name]: value }));
    setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!formData.username.trim()) {
      setFormError("Please enter your username or ID.");
      return;
    }
    if (!formData.password) {
      setFormError("Please enter your password.");
      return;
    }

    const result = await login({
      username: formData.username.trim(),
      password: formData.password,
      role: selectedRole
    });

    if (!result.success) {
      setFormError(result.error || "Authentication failed. Please verify your credentials.");
      return;
    }

    const successMsg = `Welcome back, ${result.user.name}! Redirecting to ${result.role} Portal...`;
    setFormSuccess(successMsg);
    showNotification(`Signed in as ${result.user.name} (${result.role})`, "success");

    const intendedPath = location.state?.from;
    const roleHome = getHomeRouteForRole(result.role);
    const canUseIntended =
      intendedPath &&
      ((result.role === "Receptionist" && !["/doctor", "/patient"].includes(intendedPath)) ||
        (result.role === "Doctor" && ["/doctor", "/patients", "/appointments", "/doctors"].includes(intendedPath)) ||
        (result.role === "Patient" && ["/patient", "/appointments", "/appointments/new", "/doctors"].includes(intendedPath)));

    navigate(canUseIntended ? intendedPath : roleHome, { replace: true });
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!regData.name.trim() || regData.name.trim().length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!regData.username.trim() || regData.username.trim().length < 3) {
      setFormError("Username must be at least 3 characters.");
      return;
    }
    if (!regData.password || regData.password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    const result = await register({
      name: regData.name.trim(),
      username: regData.username.trim(),
      password: regData.password,
      role: selectedRole,
      email: regData.email.trim(),
      phone: regData.phone.trim(),
      department: selectedRole === "Doctor" ? regData.department : undefined
    });

    if (!result.success) {
      setFormError(result.error || "Registration failed. Please check your details.");
      return;
    }

    const registeredUsername = regData.username.trim();
    setRegData({
      name: "",
      username: "",
      password: "",
      email: "",
      phone: "",
      department: "General Medicine"
    });
    setFormData({ username: registeredUsername, password: "" });
    setAuthMode("login");
    setFormSuccess(`Account "${registeredUsername}" registered as ${selectedRole}! Please sign in below.`);
  }

  return (
    <div className="login-page-container">
      <div className="login-card-wrapper">
        {/* Header */}
        <div className="login-header">
          <div className="login-brand-icon">🏥</div>
          <h1>MediCare Healthcare Portal</h1>
          <p>Select your authorized role to access clinical services & records</p>
        </div>

        {/* Currently logged-in alert */}
        {user && (
          <div className="current-user-banner">
            <span>Currently signed in as: <strong>{user.name}</strong> ({user.role})</span>
            <button type="button" className="btn-xs secondary-button" onClick={logout}>
              Sign Out
            </button>
          </div>
        )}

        {/* Auth Mode Switcher (Sign In / Create Account) */}
        <div className="status-tabs" style={{ marginBottom: "18px", justifyContent: "center" }} role="tablist" aria-label="Authentication Mode">
          <button
            type="button"
            role="tab"
            aria-selected={authMode === "login"}
            className={`tab-btn ${authMode === "login" ? "tab-active" : ""}`}
            onClick={() => handleModeSwitch("login")}
          >
            🔐 Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authMode === "register"}
            className={`tab-btn ${authMode === "register" ? "tab-active" : ""}`}
            onClick={() => handleModeSwitch("register")}
          >
            📝 Register Account
          </button>
        </div>

        {/* Role Selector Tabs */}
        <div className="role-selector-tabs" role="tablist" aria-label="Portal Role Selection">
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === "Receptionist"}
            className={`role-tab-btn ${selectedRole === "Receptionist" ? "role-tab-active" : ""}`}
            onClick={() => handleRoleSelect("Receptionist")}
          >
            <span className="role-tab-icon">👩‍💼</span>
            <div className="role-tab-info">
              <strong>Receptionist</strong>
              <small>Staff Desk</small>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === "Doctor"}
            className={`role-tab-btn ${selectedRole === "Doctor" ? "role-tab-active" : ""}`}
            onClick={() => handleRoleSelect("Doctor")}
          >
            <span className="role-tab-icon">👨‍⚕️</span>
            <div className="role-tab-info">
              <strong>Doctor</strong>
              <small>Specialist Portal</small>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === "Patient"}
            className={`role-tab-btn ${selectedRole === "Patient" ? "role-tab-active" : ""}`}
            onClick={() => handleRoleSelect("Patient")}
          >
            <span className="role-tab-icon">🧑‍🦱</span>
            <div className="role-tab-info">
              <strong>Patient</strong>
              <small>Self Service</small>
            </div>
          </button>
        </div>

        {/* Feedback Banners */}
        {formError && (
          <div className="form-alert form-alert-error" role="alert">
            <strong>⚠️ Authentication Error:</strong> {formError}
          </div>
        )}

        {formSuccess && (
          <div className="form-alert form-alert-success" role="alert">
            <strong>✅ Success:</strong> {formSuccess}
          </div>
        )}

        {authMode === "login" ? (
          /* Dedicated Role Login Form */
          <form onSubmit={handleSubmit} noValidate className="login-form">
            <div className="role-form-badge">
              <span>Signing in to: <strong>{selectedRole} Portal</strong></span>
            </div>

            <div className="form-group">
              <label htmlFor="login-username">
                {selectedRole === "Doctor"
                  ? "Doctor Username / ID"
                  : selectedRole === "Patient"
                  ? "Patient Username / Phone"
                  : "Staff Username / ID"} *
              </label>
              <input
                id="login-username"
                type="text"
                name="username"
                placeholder={
                  selectedRole === "Doctor"
                    ? "e.g. dr.mehta"
                    : selectedRole === "Patient"
                    ? "e.g. aarav"
                    : "e.g. receptionist"
                }
                value={formData.username}
                onChange={handleChange}
                disabled={authLoading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password *</label>
              <input
                id="login-password"
                type="password"
                name="password"
                placeholder="Enter your account password"
                value={formData.password}
                onChange={handleChange}
                disabled={authLoading}
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button login-submit-btn"
              disabled={authLoading}
            >
              {authLoading ? (
                <>
                  <span className="spinner-icon" aria-hidden="true">⏳</span>
                  Authenticating with Backend API...
                </>
              ) : (
                `Log In as ${selectedRole} →`
              )}
            </button>
          </form>
        ) : (
          /* Account Registration Form */
          <form onSubmit={handleRegisterSubmit} noValidate className="login-form">
            <div className="role-form-badge">
              <span>Registering new: <strong>{selectedRole} Account</strong></span>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="reg-name">Full Name *</label>
                <input
                  id="reg-name"
                  type="text"
                  name="name"
                  placeholder={selectedRole === "Doctor" ? "e.g. Dr. Ananya Verma" : "e.g. Rohan Kapoor"}
                  value={regData.name}
                  onChange={handleRegChange}
                  disabled={authLoading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-username">Username *</label>
                <input
                  id="reg-username"
                  type="text"
                  name="username"
                  placeholder="e.g. rohan.kapoor"
                  value={regData.username}
                  onChange={handleRegChange}
                  disabled={authLoading}
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="reg-password">Password (min 6 chars) *</label>
                <input
                  id="reg-password"
                  type="password"
                  name="password"
                  placeholder="Create a secure password"
                  value={regData.password}
                  onChange={handleRegChange}
                  disabled={authLoading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone">Phone Number</label>
                <input
                  id="reg-phone"
                  type="tel"
                  name="phone"
                  placeholder="e.g. 9876543210"
                  value={regData.phone}
                  onChange={handleRegChange}
                  disabled={authLoading}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="reg-email">Email Address</label>
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  placeholder="e.g. user@example.com"
                  value={regData.email}
                  onChange={handleRegChange}
                  disabled={authLoading}
                />
              </div>

              {selectedRole === "Doctor" && (
                <div className="form-group">
                  <label htmlFor="reg-dept">Department</label>
                  <select
                    id="reg-dept"
                    name="department"
                    value={regData.department}
                    onChange={handleRegChange}
                    disabled={authLoading}
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Dermatology">Dermatology</option>
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="primary-button login-submit-btn"
              disabled={authLoading}
            >
              {authLoading ? (
                <>
                  <span className="spinner-icon" aria-hidden="true">⏳</span>
                  Creating Account...
                </>
              ) : (
                `Create ${selectedRole} Account →`
              )}
            </button>
          </form>
        )}

        {/* Examiner Viva / Quick Credentials Reference */}
        <div className="credentials-helper-box">
          <h3>🔑 Registered Test Accounts (Backend Seed Data):</h3>
          <div className="creds-grid">
            <div
              className="cred-pill"
              onClick={() => {
                setAuthMode("login");
                setSelectedRole("Receptionist");
                setFormData({ username: "receptionist", password: "admin123" });
                setFormError("");
              }}
              title="Click to auto-fill Receptionist credentials"
            >
              <span className="cred-role">👩‍💼 Receptionist:</span>
              <code>receptionist</code> / <code>admin123</code>
            </div>

            <div
              className="cred-pill"
              onClick={() => {
                setAuthMode("login");
                setSelectedRole("Doctor");
                setFormData({ username: "dr.mehta", password: "doctor123" });
                setFormError("");
              }}
              title="Click to auto-fill Doctor credentials"
            >
              <span className="cred-role">👨‍⚕️ Doctor:</span>
              <code>dr.mehta</code> / <code>doctor123</code>
            </div>

            <div
              className="cred-pill"
              onClick={() => {
                setAuthMode("login");
                setSelectedRole("Patient");
                setFormData({ username: "aarav", password: "patient123" });
                setFormError("");
              }}
              title="Click to auto-fill Patient credentials"
            >
              <span className="cred-role">🧑‍🦱 Patient:</span>
              <code>aarav</code> / <code>patient123</code>
            </div>
          </div>
          <small className="quick-fill-hint">💡 Tip: Click any credential box above to automatically load it into the form.</small>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
