import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectHospitalStats } from "../redux/slices/hospitalSlice";
import HospitalInfo from "../components/HospitalInfo";
import Footer from "../components/Footer";

function Overview() {
  const stats = useSelector(selectHospitalStats);


  return (
    <div className="overview-page">
      {/* Hero Section */}
      <section className="overview-hero">
        <div className="hero-badge">
          Hospital Management System
        </div>

        <h1 className="hero-title">
          🏥 MediCare Hospital Management System
        </h1>

        <p className="hero-description">
          A modern, responsive hospital management system designed to
          streamline patient registration, appointment booking, doctor
          management, and hospital operations.
        </p>

        <div className="hero-actions">
          <Link to="/login" className="primary-button hero-btn">
            🔐 Role-Based Login Portal
          </Link>

          <Link to="/dashboard" className="secondary-button hero-btn">
            📊 Receptionist Dashboard
          </Link>

          <Link to="/doctor" className="outline-button hero-btn">
            👨‍⚕️ Doctor Portal
          </Link>

          <Link to="/patient" className="outline-button hero-btn">
            🧑 Patient Portal
          </Link>
        </div>
      </section>

      {/* Live System Statistics */}
      <section className="live-metrics-bar">
        <div className="metric-item">
          <span className="metric-icon">👥</span>
          <div>
            <strong className="metric-number">
              {stats.totalPatients}
            </strong>
            <span className="metric-label">
              Registered Patients
            </span>
          </div>
        </div>

        <div className="metric-item">
          <span className="metric-icon">👨‍⚕️</span>
          <div>
            <strong className="metric-number">
              {stats.totalDoctors}
            </strong>
            <span className="metric-label">
              Specialist Doctors
            </span>
          </div>
        </div>

        <div className="metric-item">
          <span className="metric-icon">📅</span>
          <div>
            <strong className="metric-number">
              {stats.totalAppointments}
            </strong>
            <span className="metric-label">
              Total Appointments
            </span>
          </div>
        </div>

        <div className="metric-item">
          <span className="metric-icon">⏳</span>
          <div>
            <strong className="metric-number">
              {stats.pendingAppointments}
            </strong>
            <span className="metric-label">
              Pending Approval
            </span>
          </div>
        </div>
      </section>

      {/* Hospital FAQ & Patient Inquiry Desk */}
      <HospitalInfo />

      {/* Fortis-Inspired Modern Hospital Footer */}
      <Footer />
    </div>
  );
}

export default Overview;
