import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import useAuth from "../context/useAuth";
import useHospital from "../context/useHospital";
import api from "../services/api";

function PatientDashboard() {
  const { user, logout } = useAuth();
  const { patients, doctors } = useHospital();

  const patientName = user?.name || "Aarav Sharma";

  // Find detailed patient record
  const patientProfile = useMemo(() => {
    return patients.find((p) => p.name === patientName) || {
      id: user?.patientId || "PAT-001",
      name: patientName,
      age: "34",
      gender: "Male",
      phone: user?.phone || "9876543210",
      email: user?.email || "patient@example.com",
      address: "B-12, Green Park Avenue, New Delhi",
      medicalHistory: "Mild hypertension, seasonal pollen allergies"
    };
  }, [patients, patientName, user]);

  const [myAppointments, setMyAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch patient appointments from API
  const fetchPatientAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAppointments({ patient: patientName });
      if (res && res.data) {
        setMyAppointments(res.data);
      }
    } catch (err) {
      console.warn("Failed to fetch patient appointments", err.message);
    } finally {
      setLoading(false);
    }
  }, [patientName]);

  useEffect(() => {
    fetchPatientAppointments();
  }, [fetchPatientAppointments]);

  return (
    <div className="patient-portal-container">
      {/* Welcome Banner */}
      <section className="welcome-banner patient-welcome-banner">
        <div className="welcome-text">
          <div className="portal-role-tag">🧑‍🦱 Patient Health Portal</div>
          <h2>Welcome, {patientProfile.name}!</h2>
          <p>
            Patient ID: <strong>{patientProfile.id}</strong> &bull; Contact: {patientProfile.phone} &bull; Email: {patientProfile.email}
          </p>
        </div>
        <div className="patient-portal-actions">
          <Link to="/appointments/new" className="primary-button btn-sm">
            🗓️ Schedule Consultation
          </Link>
          <button type="button" className="outline-button btn-sm" onClick={logout}>
            Sign Out
          </button>
        </div>
      </section>

      {/* Grid: Patient Details & Health Record */}
      <div className="dashboard-grid">
        {/* Left Column: My Appointments */}
        <section className="appointment-section">
          <div className="section-header">
            <div>
              <h2>My Consultations & Bookings</h2>
              <p>Review scheduled visits and consultation status</p>
            </div>
            <Link to="/appointments/new" className="primary-button btn-sm">
              + New Appointment
            </Link>
          </div>

          {loading ? (
            <div className="empty-state">
              <span className="spinner-icon" aria-hidden="true">⏳</span>
              <p>Fetching your consultations from server...</p>
            </div>
          ) : myAppointments.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">📅</span>
              <h3>No Appointments Booked</h3>
              <p>You have no active doctor consultations scheduled.</p>
              <Link to="/appointments/new" className="primary-button btn-sm">
                Book Your First Visit
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason / Symptoms</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myAppointments.map((apt) => (
                    <tr key={apt.id}>
                      <td>
                        <strong className="patient-name">👨‍⚕️ {apt.doctor}</strong>
                        <span className="appointment-id-tag">{apt.id}</span>
                      </td>
                      <td><span className="date-badge">{apt.date}</span></td>
                      <td><span className="time-badge">🕒 {apt.time}</span></td>
                      <td>
                        <span className="appointment-reason-preview">
                          {apt.reason || "Routine Consultation"}
                        </span>
                      </td>
                      <td>
                        <span className={`status ${apt.status.toLowerCase()}`}>
                          {apt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right Column: Health Profile Card & Specialists */}
        <section className="side-widget-column">
          {/* Patient Health Profile Card */}
          <div className="dashboard-widget">
            <div className="widget-header">
              <h3>My Medical Profile</h3>
            </div>
            <div className="patient-profile-details">
              <div className="detail-item">
                <span className="detail-label">Age & Gender:</span>
                <span className="detail-value">{patientProfile.age} yrs &bull; {patientProfile.gender}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">{patientProfile.phone}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Residential Address:</span>
                <span className="detail-value">{patientProfile.address}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Allergies & History:</span>
                <span className="detail-value highlight-count">{patientProfile.medicalHistory}</span>
              </div>
            </div>
          </div>

          {/* Available Specialists */}
          <div className="dashboard-widget">
            <div className="widget-header">
              <h3>Available Doctors</h3>
              <Link to="/doctors" className="text-link">View All &rarr;</Link>
            </div>
            <div className="doctors-mini-list">
              {doctors.slice(0, 3).map((doc) => (
                <div key={doc.id || doc.name} className="doctor-mini-card">
                  <div className="doc-avatar">👨‍⚕️</div>
                  <div className="doc-info">
                    <strong>{doc.name}</strong>
                    <small>{doc.department}</small>
                  </div>
                  <Link to="/appointments/new" className="btn-xs primary-button">
                    Book
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default PatientDashboard;
