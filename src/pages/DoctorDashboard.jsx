import React, { useState, useEffect, useMemo, useCallback } from "react";
import useAuth from "../context/useAuth";
import useHospital from "../context/useHospital";
import api from "../services/api";
import ConfirmModal from "../components/ConfirmModal";

function DoctorDashboard() {
  const { user, logout } = useAuth();
  const { doctors } = useHospital();

  const doctorName = user?.name || "Dr. Mehta";

  // Find detailed doctor profile
  const doctorProfile = useMemo(() => {
    return doctors.find((d) => d.name === doctorName) || {
      name: doctorName,
      fullName: user?.fullName || doctorName,
      department: user?.department || "Cardiology",
      schedule: "Mon - Fri (09:00 AM - 02:00 PM)",
      room: "Room 101, Cardio OPD",
      contact: `${doctorName.toLowerCase().replace(/[^a-z]/g, "")}@medicare.local`
    };
  }, [doctors, doctorName, user]);

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [aptToCancel, setAptToCancel] = useState(null);

  // Fetch appointments for this doctor from backend API
  const fetchDoctorAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAppointments({ doctor: doctorName });
      if (res && res.data) {
        setAppointments(res.data);
      }
    } catch (err) {
      console.warn("Failed to fetch doctor appointments from API", err.message);
    } finally {
      setLoading(false);
    }
  }, [doctorName]);

  useEffect(() => {
    fetchDoctorAppointments();
  }, [fetchDoctorAppointments]);

  // Update appointment status via API
  async function handleStatusChange(id, newStatus) {
    try {
      await api.updateAppointmentStatus(id, newStatus);
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
      );
    } catch (err) {
      console.error("Status update error", err);
    }
  }

  // Delete appointment via API
  async function handleDeleteAppointment() {
    if (!aptToCancel) return;
    try {
      await api.deleteAppointment(aptToCancel.id);
      setAppointments((prev) => prev.filter((a) => a.id !== aptToCancel.id));
      setAptToCancel(null);
    } catch (err) {
      console.error("Delete appointment error", err);
    }
  }

  const filteredAppointments = useMemo(() => {
    if (statusFilter === "All") return appointments;
    return appointments.filter((a) => a.status === statusFilter);
  }, [appointments, statusFilter]);

  const pendingCount = appointments.filter((a) => a.status === "Pending").length;
  const confirmedCount = appointments.filter((a) => a.status === "Confirmed").length;
  const completedCount = appointments.filter((a) => a.status === "Completed").length;

  return (
    <div className="doctor-portal-container">
      {/* Welcome Banner */}
      <section className="welcome-banner doc-welcome-banner">
        <div className="welcome-text">
          <div className="portal-role-tag">👨‍⚕️ Specialist Doctor Portal</div>
          <h2>Welcome, {doctorProfile.fullName || doctorProfile.name}!</h2>
          <p>
            Department of <strong>{doctorProfile.department}</strong> &bull; OPD: {doctorProfile.room} &bull; Hours: {doctorProfile.schedule}
          </p>
        </div>
        <div className="doc-portal-actions">
          <button type="button" className="secondary-button btn-sm" onClick={fetchDoctorAppointments}>
            🔄 Refresh Queue
          </button>
          <button type="button" className="outline-button btn-sm" onClick={logout}>
            Sign Out
          </button>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="cards">
        <div className="card stat-card-appointments">
          <div className="card-icon" aria-hidden="true">📅</div>
          <div>
            <h3>{appointments.length}</h3>
            <p>Total Consultations</p>
            <span className="card-meta">Assigned to your clinic</span>
          </div>
        </div>

        <div className="card stat-card-pending">
          <div className="card-icon" aria-hidden="true">⏳</div>
          <div>
            <h3>{pendingCount}</h3>
            <p>Pending Approval</p>
            <span className="card-meta">Action required</span>
          </div>
        </div>

        <div className="card stat-card-confirmed">
          <div className="card-icon" aria-hidden="true">🗓️</div>
          <div>
            <h3>{confirmedCount}</h3>
            <p>Confirmed Today</p>
            <span className="card-meta">Scheduled consultations</span>
          </div>
        </div>

        <div className="card stat-card-completed">
          <div className="card-icon" aria-hidden="true">✅</div>
          <div>
            <h3>{completedCount}</h3>
            <p>Completed</p>
            <span className="card-meta">Examinations concluded</span>
          </div>
        </div>
      </section>

      {/* Doctor Consultations Queue */}
      <section className="appointment-section">
        <div className="section-header">
          <div>
            <h2>My Patient Appointments Queue</h2>
            <p>Consultations scheduled with {doctorProfile.name}</p>
          </div>

          <div className="status-tabs" role="tablist">
            <button
              type="button"
              className={`tab-btn ${statusFilter === "All" ? "tab-active" : ""}`}
              onClick={() => setStatusFilter("All")}
            >
              All ({appointments.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${statusFilter === "Pending" ? "tab-active" : ""}`}
              onClick={() => setStatusFilter("Pending")}
            >
              Pending ({pendingCount})
            </button>
            <button
              type="button"
              className={`tab-btn ${statusFilter === "Confirmed" ? "tab-active" : ""}`}
              onClick={() => setStatusFilter("Confirmed")}
            >
              Confirmed ({confirmedCount})
            </button>
            <button
              type="button"
              className={`tab-btn ${statusFilter === "Completed" ? "tab-active" : ""}`}
              onClick={() => setStatusFilter("Completed")}
            >
              Completed ({completedCount})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <span className="spinner-icon" aria-hidden="true">⏳</span>
            <p>Loading doctor appointments from API...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">📋</span>
            <h3>No Appointments in Queue</h3>
            <p>No patient consultations found matching filter "{statusFilter}".</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Scheduled Date</th>
                  <th>Time</th>
                  <th>Reason / Clinical Symptoms</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((apt) => (
                  <tr key={apt.id}>
                    <td>
                      <strong className="patient-name">{apt.patient}</strong>
                      <span className="patient-id-badge">{apt.id}</span>
                    </td>
                    <td><span className="date-badge">{apt.date}</span></td>
                    <td><span className="time-badge">🕒 {apt.time}</span></td>
                    <td>
                      <span className="appointment-reason-preview" title={apt.reason}>
                        {apt.reason || "General Consultation"}
                      </span>
                    </td>
                    <td>
                      <span className={`status ${apt.status.toLowerCase()}`}>
                        {apt.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons-group">
                        {apt.status === "Pending" && (
                          <button
                            type="button"
                            className="confirm-button btn-xs"
                            onClick={() => handleStatusChange(apt.id, "Confirmed")}
                            title="Confirm appointment"
                          >
                            ✓ Accept
                          </button>
                        )}
                        {apt.status === "Confirmed" && (
                          <button
                            type="button"
                            className="complete-button btn-xs"
                            onClick={() => handleStatusChange(apt.id, "Completed")}
                            title="Mark examination completed"
                          >
                            ✓ Mark Complete
                          </button>
                        )}
                        <button
                          type="button"
                          className="delete-button btn-xs"
                          onClick={() => setAptToCancel(apt)}
                          title="Cancel appointment"
                        >
                          Cancel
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

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={aptToCancel !== null}
        title="Cancel Patient Consultation?"
        message={`Are you sure you want to cancel the appointment with ${aptToCancel?.patient} on ${aptToCancel?.date}?`}
        confirmText="Yes, Cancel"
        confirmVariant="danger"
        onConfirm={handleDeleteAppointment}
        onCancel={() => setAptToCancel(null)}
      />
    </div>
  );
}

export default DoctorDashboard;
