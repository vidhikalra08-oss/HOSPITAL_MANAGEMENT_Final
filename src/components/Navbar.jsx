import React, { useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import useHospital from "../context/useHospital";
import useAuth from "../context/useAuth";
import ConfirmModal from "./ConfirmModal";

function Navbar({ onToggleSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetToSampleData } = useHospital();
  const { user, role } = useAuth();
  const [showResetModal, setShowResetModal] = useState(false);

  // Derive route friendly title
  const getPageInfo = () => {
    switch (location.pathname) {
      case "/":
        return { title: "Project Overview & Portfolio", subtitle: "Hospital Management System Architecture & Syllabus Milestones" };
      case "/login":
        return { title: "Role-Based Authentication Portal", subtitle: "Choose Doctor, Patient, or Receptionist login credentials" };
      case "/doctor":
        return { title: "Doctor Consultation Portal", subtitle: "Assigned outpatient queue, clinical review, and status updates" };
      case "/patient":
        return { title: "Patient Health Record Portal", subtitle: "Review medical history, schedule visits, and track appointments" };
      case "/dashboard":
        return { title: "Hospital Dashboard", subtitle: "Real-time clinic statistics & active appointments overview" };
      case "/patients":
        return { title: "Patient Directory", subtitle: "Manage, search, edit and review registered patient records" };
      case "/patients/new":
        return { title: "Patient Registration", subtitle: "Register new patient with accessible field-level validation" };
      case "/appointments":
        return { title: "Appointment Management", subtitle: "Review, confirm, complete, and filter booked consultations" };
      case "/appointments/new":
        return { title: "Book Appointment", subtitle: "Schedule consultation with validation against past dates" };
      case "/doctors":
        return { title: "Doctor Directory", subtitle: "Specialist staff directory, department schedules, and availability" };
      case "/about":
        return { title: "Project Information & Viva Notes", subtitle: "Front End Engineering-II evaluation criteria and implementation breakdown" };
      default:
        return { title: "Hospital Portal", subtitle: "Healthcare administration system" };
    }
  };

  const pageInfo = getPageInfo();

  // Role visual configuration
  const avatarIcon = role === "Doctor" ? "👨‍⚕️" : role === "Patient" ? "🧑‍🦱" : role === "Receptionist" ? "👩‍💼" : "🔐";
  const userDisplayRole = role || "Guest";
  const userDisplayName = user?.name || "Not Signed In";
  const userSubtext = !user
    ? "Sign in required"
    : role === "Doctor"
    ? user?.department || "Consulting Specialist"
    : role === "Patient"
    ? `Patient ID: ${user?.patientId || "Registered"}`
    : `Staff ID: ${user?.staffId || "REC-2026"}`;

  return (
    <>
      <header className="navbar">
        <div className="navbar-left">
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>
          <div className="navbar-titles">
            <h1>{pageInfo.title}</h1>
            <p>{pageInfo.subtitle}</p>
          </div>
        </div>

        <div className="navbar-right">
          <Link
            to="/login"
            className="role-switch-btn"
            title={user ? "Switch portal role or log in" : "Sign in to MediCare Portal"}
          >
            {user ? "🔐 Switch Role" : "🔐 Sign In"}
          </Link>

          {user && (
            <button
              type="button"
              className="reset-demo-btn"
              onClick={() => setShowResetModal(true)}
              title="Reset to default Evaluation demo dataset"
            >
              🔄 Reset Demo Data
            </button>
          )}

          <div
            className="profile"
            tabIndex={0}
            aria-label={user ? `Logged in as ${userDisplayName} (${userDisplayRole})` : "Not signed in"}
            onClick={() => navigate("/login")}
            style={{ cursor: "pointer" }}
            title={user ? "Click to manage account / switch role" : "Click to sign in"}
          >
            <span className="profile-avatar" aria-hidden="true">{avatarIcon}</span>
            <div className="profile-info">
              <strong>{userDisplayName}</strong>
              <small>{userDisplayRole} &bull; {userSubtext}</small>
            </div>
          </div>
        </div>
      </header>

      <ConfirmModal
        isOpen={showResetModal}
        title="Reset Demo Dataset?"
        message="This will restore default patients, doctors, and appointments in both the backend database and local cache. Any locally entered changes will be reset."
        confirmText="Reset Data"
        confirmVariant="danger"
        onConfirm={() => {
          resetToSampleData();
          setShowResetModal(false);
        }}
        onCancel={() => setShowResetModal(false)}
      />
    </>
  );
}

export default Navbar;
