import React, { useState } from "react";
import { Link } from "react-router-dom";
import useHospital from "../context/useHospital";
import ConfirmModal from "../components/ConfirmModal";

function DoctorsPage() {
  const { doctors, appointments, addDoctor, deleteDoctor } = useHospital();

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");

  // Add doctor modal form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDoctorData, setNewDoctorData] = useState({
    name: "",
    fullName: "",
    department: "Cardiology",
    experience: "",
    schedule: "Mon - Fri (09:00 AM - 02:00 PM)",
    room: "",
    contact: ""
  });
  const [formErrors, setFormErrors] = useState({});

  // Delete doctor modal state
  const [doctorToDelete, setDoctorToDelete] = useState(null);

  // Departments list for filtering
  const departments = ["All", "Cardiology", "Neurology", "Pediatrics", "Orthopedics", "General Medicine", "Dermatology"];

  const filteredDoctors = doctors.filter((doc) => {
    const matchDept = deptFilter === "All" || doc.department === deptFilter;
    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchDept;

    const matchName = doc.name && doc.name.toLowerCase().includes(term);
    const matchFull = doc.fullName && doc.fullName.toLowerCase().includes(term);
    const matchDeptName = doc.department && doc.department.toLowerCase().includes(term);
    return matchDept && (matchName || matchFull || matchDeptName);
  });

  function handleInputChange(e) {
    const { name, value } = e.target;
    setNewDoctorData((prev) => ({ ...prev, [name]: value }));
  }

  function validateNewDoctor() {
    const errors = {};
    if (!newDoctorData.name.trim()) {
      errors.name = "Short name is required (e.g., Dr. Sharma).";
    }
    if (!newDoctorData.fullName.trim()) {
      errors.fullName = "Full name with qualifications is required.";
    }
    if (!newDoctorData.experience.trim()) {
      errors.experience = "Years of experience is required.";
    }
    if (!newDoctorData.room.trim()) {
      errors.room = "Consultation room / OPD unit is required.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleAddDoctorSubmit(e) {
    e.preventDefault();
    if (!validateNewDoctor()) return;

    addDoctor({
      name: newDoctorData.name.trim(),
      fullName: newDoctorData.fullName.trim(),
      department: newDoctorData.department,
      experience: newDoctorData.experience.trim(),
      schedule: newDoctorData.schedule.trim(),
      room: newDoctorData.room.trim(),
      contact: newDoctorData.contact.trim() || `${newDoctorData.name.toLowerCase().replace(/[^a-z]/g, "")}@medicare.local`,
      status: "Available"
    });

    setShowAddModal(false);
    setNewDoctorData({
      name: "",
      fullName: "",
      department: "Cardiology",
      experience: "",
      schedule: "Mon - Fri (09:00 AM - 02:00 PM)",
      room: "",
      contact: ""
    });
    setFormErrors({});
  }

  return (
    <div className="doctors-page">
      <div className="section-header-row">
        <div>
          <h1>Doctor Directory & Roster</h1>
          <p>Hospital medical specialists, clinical departments, consulting hours, and assigned patients.</p>
        </div>
        <button
          type="button"
          className="primary-button"
          onClick={() => setShowAddModal(true)}
        >
          ➕ Add Specialist Doctor
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="doctors-toolbar">
        <div className="search-input-wrapper">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search doctor by name or specialty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search doctors"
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

        <div className="department-filter-select">
          <label htmlFor="dept-filter-select">Filter Dept: </label>
          <select
            id="dept-filter-select"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Doctor Cards Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">👨‍⚕️</span>
          <h3>No Doctors Found</h3>
          <p>No specialist matches your current filter or search criteria.</p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSearchTerm("");
              setDeptFilter("All");
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="doctors-grid">
          {filteredDoctors.map((doc, idx) => {
            const assignedAppointments = appointments.filter(
              (a) => a.doctor === doc.name
            );

            return (
              <div key={doc.id || doc.name || idx} className="doctor-card">
                <div className="doctor-card-top">
                  <div className="doctor-avatar-circle" aria-hidden="true">👨‍⚕️</div>
                  <div className="doctor-title-box">
                    <h3>{doc.name}</h3>
                    <p className="doctor-fullname">{doc.fullName || doc.name}</p>
                    <span className="doctor-dept-pill">{doc.department}</span>
                  </div>
                  <span className="doctor-status-tag">Active</span>
                </div>

                <div className="doctor-details-list">
                  <div className="detail-item">
                    <span className="detail-label">🎓 Experience:</span>
                    <span className="detail-value">{doc.experience || "10+ years"}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">🕒 Schedule:</span>
                    <span className="detail-value">{doc.schedule || "Mon-Fri (09:00 AM - 02:00 PM)"}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">🏥 OPD Room:</span>
                    <span className="detail-value">{doc.room || "OPD Ward A"}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">✉️ Email:</span>
                    <span className="detail-value">{doc.contact || `${doc.name}@medicare.local`}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">📅 Bookings:</span>
                    <span className="detail-value highlight-count">
                      {assignedAppointments.length} assigned
                    </span>
                  </div>
                </div>

                <div className="doctor-card-actions">
                  <Link
                    to="/appointments/new"
                    className="primary-button btn-sm"
                    title={`Book appointment with ${doc.name}`}
                  >
                    🗓️ Book Consultation
                  </Link>

                  <button
                    type="button"
                    className="delete-button btn-sm"
                    onClick={() => setDoctorToDelete(doc)}
                    title="Remove doctor record"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Doctor Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Specialist Doctor</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddDoctorSubmit} noValidate>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="doc-short-name">Display Name *</label>
                  <input
                    id="doc-short-name"
                    type="text"
                    name="name"
                    placeholder="e.g. Dr. Chopra"
                    value={newDoctorData.name}
                    onChange={handleInputChange}
                    className={formErrors.name ? "input-error" : ""}
                    required
                  />
                  {formErrors.name && <span className="field-error-message">{formErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="doc-dept">Clinical Department *</label>
                  <select
                    id="doc-dept"
                    name="department"
                    value={newDoctorData.department}
                    onChange={handleInputChange}
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Dermatology">Dermatology</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="doc-full-name">Full Name & Qualifications *</label>
                <input
                  id="doc-full-name"
                  type="text"
                  name="fullName"
                  placeholder="e.g. Dr. Vikram Chopra, MD, DM (Cardiology)"
                  value={newDoctorData.fullName}
                  onChange={handleInputChange}
                  className={formErrors.fullName ? "input-error" : ""}
                  required
                />
                {formErrors.fullName && <span className="field-error-message">{formErrors.fullName}</span>}
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="doc-exp">Experience *</label>
                  <input
                    id="doc-exp"
                    type="text"
                    name="experience"
                    placeholder="e.g. 10 years"
                    value={newDoctorData.experience}
                    onChange={handleInputChange}
                    className={formErrors.experience ? "input-error" : ""}
                    required
                  />
                  {formErrors.experience && <span className="field-error-message">{formErrors.experience}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="doc-room">Consultation Room / Ward *</label>
                  <input
                    id="doc-room"
                    type="text"
                    name="room"
                    placeholder="e.g. Room 205, Block B"
                    value={newDoctorData.room}
                    onChange={handleInputChange}
                    className={formErrors.room ? "input-error" : ""}
                    required
                  />
                  {formErrors.room && <span className="field-error-message">{formErrors.room}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="doc-schedule">Consultation Schedule</label>
                <input
                  id="doc-schedule"
                  type="text"
                  name="schedule"
                  placeholder="e.g. Mon - Fri (09:00 AM - 02:00 PM)"
                  value={newDoctorData.schedule}
                  onChange={handleInputChange}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Save Doctor Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Doctor Deletion */}
      <ConfirmModal
        isOpen={doctorToDelete !== null}
        title="Remove Doctor Record?"
        message={`Are you sure you want to remove ${doctorToDelete?.name} (${doctorToDelete?.department}) from the active staff directory?`}
        confirmText="Yes, Delete Doctor"
        confirmVariant="danger"
        onConfirm={() => {
          if (doctorToDelete) {
            deleteDoctor(doctorToDelete.id || doctorToDelete.name);
            setDoctorToDelete(null);
          }
        }}
        onCancel={() => setDoctorToDelete(null)}
      />
    </div>
  );
}

export default DoctorsPage;
