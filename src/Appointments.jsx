import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import useHospital from "./context/useHospital";
import ConfirmModal from "./components/ConfirmModal";

function Appointments({
  appointments: propAppointments,
  deleteAppointment: propDeleteAppointment,
  updateAppointmentStatus: propUpdateAppointmentStatus
}) {
  const context = useHospital();
  // Support both props from Evaluation-I and Context API
  const appointments = propAppointments || context.appointments;
  const deleteAppointment = propDeleteAppointment || context.deleteAppointment;
  const updateAppointmentStatus = propUpdateAppointmentStatus || context.updateAppointmentStatus;

  // Filter and search states
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Deletion modal state
  const [appointmentToDelete, setAppointmentToDelete] = useState(null);

  // Compute status counts for tab badges
  const counts = useMemo(() => {
    return {
      all: appointments.length,
      pending: appointments.filter((a) => a.status === "Pending").length,
      confirmed: appointments.filter((a) => a.status === "Confirmed").length,
      completed: appointments.filter((a) => a.status === "Completed").length
    };
  }, [appointments]);

  // Filtered appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      // Status match
      const matchStatus = statusFilter === "All" || a.status === statusFilter;

      // Search match
      const term = searchTerm.toLowerCase().trim();
      if (!term) return matchStatus;

      const matchPatient = a.patient && a.patient.toLowerCase().includes(term);
      const matchDoctor = a.doctor && a.doctor.toLowerCase().includes(term);
      const matchDate = a.date && a.date.includes(term);
      const matchReason = a.reason && a.reason.toLowerCase().includes(term);
      const matchId = a.id && a.id.toLowerCase().includes(term);

      return matchStatus && (matchPatient || matchDoctor || matchDate || matchReason || matchId);
    });
  }, [appointments, statusFilter, searchTerm]);

  return (
    <div className="appointments-container">
      <div className="section-header-row">
        <div>
          <h1>Appointments</h1>
          <p>All booked consultations, patient queues, and confirmation workflows.</p>
        </div>
        <Link to="/appointments/new" className="primary-button">
          🗓️ Book New Appointment
        </Link>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="appointments-toolbar">
        {/* Status filter tabs */}
        <div className="status-tabs" role="tablist" aria-label="Appointment Status Filters">
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "All"}
            className={`tab-btn ${statusFilter === "All" ? "tab-active" : ""}`}
            onClick={() => setStatusFilter("All")}
          >
            All <span className="tab-badge">{counts.all}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "Pending"}
            className={`tab-btn ${statusFilter === "Pending" ? "tab-active" : ""}`}
            onClick={() => setStatusFilter("Pending")}
          >
            Pending <span className="tab-badge tab-badge-pending">{counts.pending}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "Confirmed"}
            className={`tab-btn ${statusFilter === "Confirmed" ? "tab-active" : ""}`}
            onClick={() => setStatusFilter("Confirmed")}
          >
            Confirmed <span className="tab-badge tab-badge-confirmed">{counts.confirmed}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "Completed"}
            className={`tab-btn ${statusFilter === "Completed" ? "tab-active" : ""}`}
            onClick={() => setStatusFilter("Completed")}
          >
            Completed <span className="tab-badge tab-badge-completed">{counts.completed}</span>
          </button>
        </div>

        {/* Search input */}
        <div className="search-input-wrapper">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by patient, doctor, or date..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search appointments"
          />
          {searchTerm && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Appointments Table or Empty State */}
      {appointments.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">📅</span>
          <h3>No Appointments Booked Yet</h3>
          <p>No patients have scheduled consultations in the system.</p>
          <Link to="/appointments/new" className="primary-button">
            Book First Appointment
          </Link>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">🔍</span>
          <h3>No Appointments Found</h3>
          <p>
            No appointments matched your filter criteria (Status: {statusFilter}
            {searchTerm ? `, Search: "${searchTerm}"` : ""}).
          </p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setStatusFilter("All");
              setSearchTerm("");
            }}
          >
            Reset All Filters
          </button>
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
                <th>Reason / Notes</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.map((appointment, index) => {
                // Find actual index in context/prop array for index-based handlers
                const originalIndex = appointments.findIndex(
                  (a) => (a.id && a.id === appointment.id) || (a.patient === appointment.patient && a.date === appointment.date && a.time === appointment.time)
                );
                const targetIdOrIndex = appointment.id || (originalIndex !== -1 ? originalIndex : index);

                return (
                  <tr key={appointment.id || originalIndex}>
                    <td>
                      <strong className="patient-name">{appointment.patient}</strong>
                      {appointment.id && <span className="appointment-id-tag">{appointment.id}</span>}
                    </td>

                    <td>
                      <span className="doctor-badge-cell">👨‍⚕️ {appointment.doctor}</span>
                    </td>

                    <td>
                      <span className="date-badge">{appointment.date}</span>
                    </td>

                    <td>
                      <span className="time-badge">🕒 {appointment.time}</span>
                    </td>

                    <td>
                      <span className="appointment-reason-text">
                        {appointment.reason || "General Consultation"}
                      </span>
                    </td>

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
                            className="edit-button confirm-action-btn"
                            onClick={() => updateAppointmentStatus(targetIdOrIndex, "Confirmed")}
                            title="Confirm appointment for patient"
                          >
                            ✓ Confirm
                          </button>
                        )}

                        {appointment.status === "Confirmed" && (
                          <button
                            type="button"
                            className="edit-button complete-action-btn"
                            onClick={() => updateAppointmentStatus(targetIdOrIndex, "Completed")}
                            title="Mark consultation completed"
                          >
                            ✓ Complete
                          </button>
                        )}

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => setAppointmentToDelete(appointment)}
                          title="Delete appointment"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirmation Modal for Appointment Deletion */}
      <ConfirmModal
        isOpen={appointmentToDelete !== null}
        title="Delete Appointment Record?"
        message={`Are you sure you want to delete the appointment for "${appointmentToDelete?.patient}" with ${appointmentToDelete?.doctor} on ${appointmentToDelete?.date}?`}
        confirmText="Yes, Delete"
        confirmVariant="danger"
        onConfirm={() => {
          if (appointmentToDelete) {
            if (appointmentToDelete.id) {
              deleteAppointment(appointmentToDelete.id);
            } else {
              const idx = appointments.findIndex((a) => a === appointmentToDelete);
              deleteAppointment(idx !== -1 ? idx : 0);
            }
            setAppointmentToDelete(null);
          }
        }}
        onCancel={() => setAppointmentToDelete(null)}
      />
    </div>
  );
}

export default Appointments;
