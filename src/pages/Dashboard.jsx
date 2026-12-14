import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  selectDoctors,
  selectAppointments,
  selectHospitalStats,
  updateAppointmentStatusThunk,
  deleteAppointmentThunk
} from "../redux/slices/hospitalSlice";
import ConfirmModal from "../components/ConfirmModal";

function Dashboard() {
  const dispatch = useDispatch();
  const doctors = useSelector(selectDoctors);
  const appointments = useSelector(selectAppointments);
  const stats = useSelector(selectHospitalStats);

  const updateAppointmentStatus = (id, status) => {
    dispatch(updateAppointmentStatusThunk({ indexOrId: id, newStatus: status }));
  };

  const deleteAppointment = (id) => {
    dispatch(deleteAppointmentThunk(id));
  };

  const [appointmentToDelete, setAppointmentToDelete] = useState(null);

  // Take the 5 most recent appointments
  const recentAppointments = appointments.slice(0, 6);

  return (
    <div className="dashboard-page">
      {/* Welcome Banner */}
      <section className="welcome-banner">
        <div className="welcome-text">
          <h2>Welcome back, Receptionist! 👋</h2>
          <p>
            Here is the current operational overview for today (<strong>26 October 2026</strong>).
            All metrics are computed live from application state.
          </p>
        </div>
        <div className="quick-actions-bar">
          <Link to="/patients/new" className="primary-button btn-sm">
            ➕ Register Patient
          </Link>
          <Link to="/appointments/new" className="secondary-button btn-sm">
            🗓️ Book Appointment
          </Link>
          <Link to="/doctors" className="outline-button btn-sm">
            👨‍⚕️ View Doctors
          </Link>
        </div>
      </section>

      {/* Hospital Metrics Cards */}
      <section className="cards" aria-label="Hospital Statistics">
        {/* Total Patients */}
        <div className="card stat-card-patients">
          <div className="card-icon" aria-hidden="true">👥</div>
          <div>
            <h3>{stats.totalPatients}</h3>
            <p>Total Patients</p>
            <span className="card-meta">Registered records</span>
          </div>
        </div>

        {/* Total Doctors */}
        <div className="card stat-card-doctors">
          <div className="card-icon" aria-hidden="true">👨‍⚕️</div>
          <div>
            <h3>{stats.totalDoctors}</h3>
            <p>Active Doctors</p>
            <span className="card-meta">All departments</span>
          </div>
        </div>

        {/* Total Appointments */}
        <div className="card stat-card-appointments">
          <div className="card-icon" aria-hidden="true">📅</div>
          <div>
            <h3>{stats.totalAppointments}</h3>
            <p>Total Appointments</p>
            <span className="card-meta">{stats.todayAppointments} scheduled today</span>
          </div>
        </div>

        {/* Pending Appointments */}
        <div className="card stat-card-pending">
          <div className="card-icon" aria-hidden="true">⏳</div>
          <div>
            <h3>{stats.pendingAppointments}</h3>
            <p>Pending Approval</p>
            <span className="card-meta">Requires action</span>
          </div>
        </div>

        {/* Confirmed Appointments */}
        <div className="card stat-card-confirmed">
          <div className="card-icon" aria-hidden="true">🗓️</div>
          <div>
            <h3>{stats.confirmedAppointments}</h3>
            <p>Confirmed</p>
            <span className="card-meta">Ready for consultation</span>
          </div>
        </div>

        {/* Completed Appointments */}
        <div className="card stat-card-completed">
          <div className="card-icon" aria-hidden="true">✅</div>
          <div>
            <h3>{stats.completedAppointments}</h3>
            <p>Completed</p>
            <span className="card-meta">Consultation finished</span>
          </div>
        </div>
      </section>

      {/* Main Dashboard Two-Column Layout */}
      <div className="dashboard-grid">
        {/* Left Column: Recent Appointments Table */}
        <section className="appointment-section">
          <div className="section-header">
            <div>
              <h2>Recent Appointments</h2>
              <p>Real-time queue of scheduled patient consultations</p>
            </div>
            <Link to="/appointments" className="view-button">
              View All ({appointments.length})
            </Link>
          </div>

          {appointments.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">📋</span>
              <p>No appointments booked yet.</p>
              <Link to="/appointments/new" className="primary-button btn-sm">
                Book First Appointment
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((appointment, index) => (
                    <tr key={appointment.id || index}>
                      <td>
                        <strong className="patient-name-cell">{appointment.patient}</strong>
                        {appointment.reason && (
                          <span className="appointment-reason-preview">{appointment.reason}</span>
                        )}
                      </td>
                      <td>{appointment.doctor}</td>
                      <td>{appointment.date}</td>
                      <td>{appointment.time}</td>
                      <td>
                        <span
                          className={`status ${
                            appointment.status === "Pending"
                              ? "pending"
                              : appointment.status === "Confirmed"
                              ? "confirmed"
                              : "completed"
                          }`}
                        >
                          {appointment.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons-group">
                          {appointment.status === "Pending" && (
                            <button
                              type="button"
                              className="confirm-button btn-xs"
                              onClick={() => updateAppointmentStatus(appointment.id || index, "Confirmed")}
                              title="Confirm this appointment"
                            >
                              ✓ Confirm
                            </button>
                          )}
                          {appointment.status === "Confirmed" && (
                            <button
                              type="button"
                              className="complete-button btn-xs"
                              onClick={() => updateAppointmentStatus(appointment.id || index, "Completed")}
                              title="Mark appointment completed"
                            >
                              ✓ Complete
                            </button>
                          )}
                          <button
                            type="button"
                            className="delete-button btn-xs"
                            onClick={() => setAppointmentToDelete(appointment.id || index)}
                            title="Delete appointment"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right Column: Specialists On Duty & Fast Nav */}
        <section className="side-widget-column">
          {/* Active Doctors Widget */}
          <div className="dashboard-widget">
            <div className="widget-header">
              <h3>Specialists On Duty</h3>
              <Link to="/doctors" className="text-link">Manage &rarr;</Link>
            </div>
            <div className="doctors-mini-list">
              {doctors.slice(0, 4).map((doc) => (
                <div key={doc.id || doc.name} className="doctor-mini-card">
                  <div className="doc-avatar">👨‍⚕️</div>
                  <div className="doc-info">
                    <strong>{doc.name}</strong>
                    <small>{doc.department}</small>
                    <span className="doc-schedule-tag">{doc.schedule || "Active Today"}</span>
                  </div>
                  <span className="status-badge-online">Available</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Shortcuts Widget */}
          <div className="dashboard-widget">
            <div className="widget-header">
              <h3>Clinic Reception Shortcuts</h3>
            </div>
            <ul className="shortcuts-list">
              <li>
                <Link to="/patients/new">
                  <span>➕ Register New Walk-in Patient</span>
                  <span className="arrow">&rarr;</span>
                </Link>
              </li>
              <li>
                <Link to="/appointments/new">
                  <span>🗓️ Schedule Doctor Consultation</span>
                  <span className="arrow">&rarr;</span>
                </Link>
              </li>
              <li>
                <Link to="/patients">
                  <span>🔍 Search & Edit Patient Directory</span>
                  <span className="arrow">&rarr;</span>
                </Link>
              </li>
              <li>
                <Link to="/about">
                  <span>📋 Review Evaluation-II Concepts</span>
                  <span className="arrow">&rarr;</span>
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </div>

      {/* Confirmation modal for appointment deletion */}
      <ConfirmModal
        isOpen={appointmentToDelete !== null}
        title="Cancel & Delete Appointment?"
        message="Are you sure you want to remove this appointment? This action cannot be undone."
        confirmText="Yes, Delete"
        confirmVariant="danger"
        onConfirm={() => {
          if (appointmentToDelete !== null) {
            deleteAppointment(appointmentToDelete);
            setAppointmentToDelete(null);
          }
        }}
        onCancel={() => setAppointmentToDelete(null)}
      />
    </div>
  );
}

export default Dashboard;
