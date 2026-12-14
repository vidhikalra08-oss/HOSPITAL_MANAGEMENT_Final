import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import useHospital from "./context/useHospital";
import ConfirmModal from "./components/ConfirmModal";

function PatientList({
  patients: propPatients,
  deletePatient: propDeletePatient,
  updatePatient: propUpdatePatient
}) {
  const context = useHospital();
  // Support both props from Evaluation-I and Context API
  const patients = propPatients || context.patients;
  const deletePatient = propDeletePatient || context.deletePatient;
  const updatePatient = propUpdatePatient || context.updatePatient;

  // Search filter
  const [searchTerm, setSearchTerm] = useState("");

  // Edit State
  const [editIndex, setEditIndex] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    phone: "",
    email: "",
    address: "",
    medicalHistory: ""
  });
  const [editErrors, setEditErrors] = useState({});

  // Delete modal state
  const [patientToDelete, setPatientToDelete] = useState(null);

  // Filtered patients by name, phone, address, or ID
  const filteredPatients = useMemo(() => {
    if (!searchTerm.trim()) return patients;
    const term = searchTerm.toLowerCase().trim();
    return patients.filter((p) => {
      const matchName = p.name && p.name.toLowerCase().includes(term);
      const matchPhone = p.phone && p.phone.includes(term);
      const matchAddress = p.address && p.address.toLowerCase().includes(term);
      const matchId = p.id && p.id.toLowerCase().includes(term);
      return matchName || matchPhone || matchAddress || matchId;
    });
  }, [patients, searchTerm]);

  function startEdit(patient, index) {
    setEditIndex(index);
    setEditId(patient.id || null);
    setEditFormData({
      name: patient.name || "",
      age: patient.age || "",
      gender: patient.gender || "Male",
      phone: patient.phone || "",
      email: patient.email || "",
      address: patient.address || "",
      medicalHistory: patient.medicalHistory || ""
    });
    setEditErrors({});
  }

  function handleEditChange(e) {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  }

  function validateEditForm() {
    const errs = {};
    if (!editFormData.name.trim()) {
      errs.name = "Name is required.";
    }
    if (!editFormData.age || Number(editFormData.age) < 1 || Number(editFormData.age) > 120) {
      errs.age = "Valid age (1-120) is required.";
    }
    if (!/^[0-9]{10}$/.test(editFormData.phone.trim())) {
      errs.phone = "10-digit phone number is required.";
    }
    if (editFormData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editFormData.email.trim())) {
      errs.email = "Valid email address is required.";
    }
    if (!editFormData.address.trim() || editFormData.address.trim().length < 5) {
      errs.address = "Address must be at least 5 characters.";
    }
    setEditErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function saveEdit(e) {
    e.preventDefault();

    if (!validateEditForm()) {
      return;
    }

    const updatedPatient = {
      ...(editId ? { id: editId } : {}),
      name: editFormData.name.trim(),
      age: String(editFormData.age),
      gender: editFormData.gender,
      phone: editFormData.phone.trim(),
      email: editFormData.email.trim(),
      address: editFormData.address.trim(),
      medicalHistory: editFormData.medicalHistory.trim()
    };

    if (editId) {
      updatePatient(editId, updatedPatient);
    } else {
      updatePatient(editIndex, updatedPatient);
    }

    setEditIndex(null);
    setEditId(null);
  }

  function cancelEdit() {
    setEditIndex(null);
    setEditId(null);
    setEditErrors({});
  }

  return (
    <div className="patient-list-container">
      <div className="section-header-row">
        <div>
          <h1>Patient Directory</h1>
          <p>Complete directory of all registered hospital patients with instant search and record editing.</p>
        </div>
        <Link to="/patients/new" className="primary-button">
          ➕ Register New Patient
        </Link>
      </div>

      {/* Search and Filter Toolbar */}
      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by patient name, phone number, address, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search patients"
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
        <div className="results-count-badge">
          Showing <strong>{filteredPatients.length}</strong> of {patients.length} patients
        </div>
      </div>

      {/* Patient Table or Empty State */}
      {patients.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">👥</span>
          <h3>No Patients Registered Yet</h3>
          <p>Get started by registering the first patient in the hospital system.</p>
          <Link to="/patients/new" className="primary-button">
            Register First Patient
          </Link>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">🔍</span>
          <h3>No Matching Patients Found</h3>
          <p>No records matched your search query "{searchTerm}". Try a different term or clear the filter.</p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setSearchTerm("")}
          >
            Clear Search Filter
          </button>
        </div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Patient Details</th>
                <th>Age / Gender</th>
                <th>Contact</th>
                <th>Address</th>
                <th>Medical Notes</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPatients.map((patient, index) => {
                // Find actual original index in patients array for index-based handlers
                const originalIndex = patients.findIndex(
                  (p) => (p.id && p.id === patient.id) || (p.name === patient.name && p.phone === patient.phone)
                );

                return (
                  <tr key={patient.id || originalIndex}>
                    <td>
                      <div className="patient-cell-profile">
                        <span className="patient-avatar-mini" aria-hidden="true">
                          {patient.gender === "Female" ? "👩" : "👨"}
                        </span>
                        <div>
                          <strong className="patient-name">{patient.name}</strong>
                          {patient.id && (
                            <span className="patient-id-badge">{patient.id}</span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="patient-age">{patient.age} yrs</span>
                      <small className="patient-gender-tag">{patient.gender || "Not specified"}</small>
                    </td>

                    <td>
                      <div className="contact-cell">
                        <span className="phone-number">📞 {patient.phone}</span>
                        {patient.email ? (
                          <span className="email-address">✉️ {patient.email}</span>
                        ) : (
                          <small className="no-email">No email recorded</small>
                        )}
                      </div>
                    </td>

                    <td className="address-cell">
                      <span>{patient.address}</span>
                    </td>

                    <td className="notes-cell">
                      <span className="notes-text" title={patient.medicalHistory}>
                        {patient.medicalHistory || "None reported"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons-group">
                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => startEdit(patient, originalIndex !== -1 ? originalIndex : index)}
                          aria-label={`Edit ${patient.name}`}
                        >
                          ✏️ Edit
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => setPatientToDelete(patient)}
                          aria-label={`Delete ${patient.name}`}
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

      {/* Edit Form Modal Box */}
      {editIndex !== null && (
        <div className="edit-modal-backdrop" onClick={cancelEdit}>
          <div className="edit-box modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Patient Details</h2>
              <button
                type="button"
                className="modal-close"
                onClick={cancelEdit}
                aria-label="Close edit modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={saveEdit} noValidate>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="edit-name">Patient Name *</label>
                  <input
                    id="edit-name"
                    type="text"
                    name="name"
                    placeholder="Patient Name"
                    value={editFormData.name}
                    onChange={handleEditChange}
                    className={editErrors.name ? "input-error" : ""}
                    required
                  />
                  {editErrors.name && <span className="field-error-message">{editErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="edit-age">Age (Years) *</label>
                  <input
                    id="edit-age"
                    type="number"
                    name="age"
                    placeholder="Age"
                    min="1"
                    max="120"
                    value={editFormData.age}
                    onChange={handleEditChange}
                    className={editErrors.age ? "input-error" : ""}
                    required
                  />
                  {editErrors.age && <span className="field-error-message">{editErrors.age}</span>}
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="edit-gender">Gender</label>
                  <select
                    id="edit-gender"
                    name="gender"
                    value={editFormData.gender}
                    onChange={handleEditChange}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-phone">Phone Number (10 Digits) *</label>
                  <input
                    id="edit-phone"
                    type="tel"
                    name="phone"
                    placeholder="10-digit Phone"
                    maxLength="10"
                    value={editFormData.phone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setEditFormData((p) => ({ ...p, phone: val }));
                    }}
                    className={editErrors.phone ? "input-error" : ""}
                    required
                  />
                  {editErrors.phone && <span className="field-error-message">{editErrors.phone}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="edit-email">Email Address</label>
                <input
                  id="edit-email"
                  type="email"
                  name="email"
                  placeholder="patient@example.com"
                  value={editFormData.email}
                  onChange={handleEditChange}
                  className={editErrors.email ? "input-error" : ""}
                />
                {editErrors.email && <span className="field-error-message">{editErrors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="edit-address">Residential Address *</label>
                <input
                  id="edit-address"
                  type="text"
                  name="address"
                  placeholder="Address"
                  value={editFormData.address}
                  onChange={handleEditChange}
                  className={editErrors.address ? "input-error" : ""}
                  required
                />
                {editErrors.address && <span className="field-error-message">{editErrors.address}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="edit-medical">Medical Notes</label>
                <textarea
                  id="edit-medical"
                  name="medicalHistory"
                  rows="2"
                  placeholder="Known allergies, health conditions"
                  value={editFormData.medicalHistory}
                  onChange={handleEditChange}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Patient Deletion */}
      <ConfirmModal
        isOpen={patientToDelete !== null}
        title="Delete Patient Record?"
        message={`Are you sure you want to delete "${patientToDelete?.name}"? All associated contact and medical history will be removed.`}
        confirmText="Yes, Delete Record"
        confirmVariant="danger"
        onConfirm={() => {
          if (patientToDelete) {
            if (patientToDelete.id) {
              deletePatient(patientToDelete.id);
            } else {
              const idx = patients.findIndex((p) => p.name === patientToDelete.name);
              deletePatient(idx);
            }
            setPatientToDelete(null);
          }
        }}
        onCancel={() => setPatientToDelete(null)}
      />
    </div>
  );
}

export default PatientList;
