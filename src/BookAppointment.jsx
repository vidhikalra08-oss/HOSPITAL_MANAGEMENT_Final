import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useHospital from "./context/useHospital";

function BookAppointment({
  patients: propPatients,
  addAppointment: propAddAppointment
}) {
  const context = useHospital();
  const navigate = useNavigate();

  const patients = propPatients || context.patients;
  const doctors = context.doctors || [
    { name: "Dr. Mehta", department: "Cardiology" },
    { name: "Dr. Singh", department: "Neurology" },
    { name: "Dr. Kapoor", department: "Pediatrics" }
  ];
  const handleAddAppointment = propAddAppointment || context.addAppointment;

  // Today's date string YYYY-MM-DD
  const todayDateString = new Date().toISOString().split("T")[0];

  // Form states
  const [patient, setPatient] = useState("");
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");

  // Validation errors & touched states
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [bookedDetails, setBookedDetails] = useState(null);

  function validateField(fieldName, val) {
    let err = "";
    switch (fieldName) {
      case "patient":
        if (!val || val === "") {
          err = "Please select a registered patient.";
        }
        break;

      case "doctor":
        if (!val || val === "") {
          err = "Please select a consulting doctor.";
        }
        break;

      case "date":
        if (!val) {
          err = "Appointment date is required.";
        } else {
          // Compare against today's date
          const selected = new Date(val + "T00:00:00");
          const today = new Date(todayDateString + "T00:00:00");
          if (selected < today) {
            err = "Appointment date cannot be in the past. Please select today or a future date.";
          }
        }
        break;

      case "time":
        if (!val) {
          err = "Appointment time is required.";
        }
        break;

      case "reason":
        if (!val || !val.trim()) {
          err = "Please provide the reason or symptoms for the consultation.";
        } else if (val.trim().length < 3) {
          err = "Reason must be at least 3 characters long.";
        }
        break;

      default:
        break;
    }
    return err;
  }

  function handleBlur(field, value) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: err }));
  }

  function validateForm() {
    const errs = {};
    const patientErr = validateField("patient", patient);
    if (patientErr) errs.patient = patientErr;

    const doctorErr = validateField("doctor", doctor);
    if (doctorErr) errs.doctor = doctorErr;

    const dateErr = validateField("date", date);
    if (dateErr) errs.date = dateErr;

    const timeErr = validateField("time", time);
    if (timeErr) errs.time = timeErr;

    const reasonErr = validateField("reason", reason);
    if (reasonErr) errs.reason = reasonErr;

    setErrors(errs);
    setTouched({
      patient: true,
      doctor: true,
      date: true,
      time: true,
      reason: true
    });
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmissionError("");

    if (!validateForm()) {
      setSubmissionError("Please fix the highlighted errors before booking.");
      return;
    }

    setIsSubmitting(true);

    try {
      const appointment = {
        patient: patient,
        doctor: doctor,
        date: date,
        time: time,
        reason: reason.trim(),
        status: "Pending"
      };

      const result = await handleAddAppointment(appointment);
      if (result && result.success === false) {
        throw new Error(result.error || "Failed to schedule appointment.");
      }

      setBookedDetails({ patient, doctor, date, time });
      setSubmitSuccess(true);

      // Reset form
      setPatient("");
      setDoctor("");
      setDate("");
      setTime("");
      setReason("");
      setErrors({});
      setTouched({});
    } catch (err) {
      setSubmissionError(err.message || "Failed to book appointment. Entered details preserved.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="booking-container">
      <div className="page-header-box">
        <h1>Book Appointment</h1>
        <p>Schedule a patient consultation with a specialist doctor. Validates against past dates and missing data.</p>
      </div>

      {/* Success banner */}
      {submitSuccess && bookedDetails && (
        <div className="form-alert form-alert-success" role="alert">
          <div className="alert-text">
            <strong>✅ Appointment Booked Successfully!</strong>
            <p>
              Consultation scheduled for <strong>{bookedDetails.patient}</strong> with{" "}
              <strong>{bookedDetails.doctor}</strong> on <strong>{bookedDetails.date}</strong> at{" "}
              <strong>{bookedDetails.time}</strong>. Status: <span className="status pending">Pending</span>
            </p>
          </div>
          <div className="alert-actions">
            <button
              type="button"
              className="btn-sm primary-button"
              onClick={() => navigate("/appointments")}
            >
              Go to Appointments Queue &rarr;
            </button>
            <button
              type="button"
              className="btn-sm secondary-button"
              onClick={() => setSubmitSuccess(false)}
            >
              Book Another
            </button>
          </div>
        </div>
      )}

      {/* Top submission error */}
      {submissionError && (
        <div className="form-alert form-alert-error" role="alert">
          <strong>⚠️ Booking Incomplete:</strong> {submissionError}
        </div>
      )}

      {patients.length === 0 && (
        <div className="form-notice-warning" role="alert">
          <span>⚠️ <strong>No patients registered!</strong> Please </span>
          <Link to="/patients/new" className="text-link">register a patient</Link>
          <span> first to book an appointment.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="hospital-form">
        {/* Patient Selection */}
        <div className="form-group">
          <label htmlFor="select-patient">
            Select Registered Patient <span className="required-star">*</span>
          </label>
          <select
            id="select-patient"
            value={patient}
            onChange={(e) => {
              setPatient(e.target.value);
              if (touched.patient) {
                setErrors((p) => ({ ...p, patient: validateField("patient", e.target.value) }));
              }
            }}
            onBlur={() => handleBlur("patient", patient)}
            aria-required="true"
            aria-invalid={!!errors.patient}
            aria-describedby={errors.patient ? "patient-error" : undefined}
            className={errors.patient && touched.patient ? "input-error" : ""}
            disabled={isSubmitting}
          >
            <option value="">-- Choose a patient --</option>
            {patients.map((p, index) => (
              <option key={p.id || index} value={p.name}>
                {p.name} {p.age ? `(${p.age} yrs)` : ""} - {p.phone || "No phone"}
              </option>
            ))}
          </select>
          {errors.patient && touched.patient && (
            <span id="patient-error" className="field-error-message" role="alert">
              {errors.patient}
            </span>
          )}
        </div>

        {/* Doctor Selection */}
        <div className="form-group">
          <label htmlFor="select-doctor">
            Select Consulting Doctor <span className="required-star">*</span>
          </label>
          <select
            id="select-doctor"
            value={doctor}
            onChange={(e) => {
              setDoctor(e.target.value);
              if (touched.doctor) {
                setErrors((p) => ({ ...p, doctor: validateField("doctor", e.target.value) }));
              }
            }}
            onBlur={() => handleBlur("doctor", doctor)}
            aria-required="true"
            aria-invalid={!!errors.doctor}
            aria-describedby={errors.doctor ? "doctor-error" : undefined}
            className={errors.doctor && touched.doctor ? "input-error" : ""}
            disabled={isSubmitting}
          >
            <option value="">-- Choose a doctor --</option>
            {doctors.map((doc, index) => (
              <option key={doc.id || doc.name || index} value={doc.name}>
                {doc.name} - {doc.department || "Specialist"} {doc.schedule ? `(${doc.schedule})` : ""}
              </option>
            ))}
          </select>
          {errors.doctor && touched.doctor && (
            <span id="doctor-error" className="field-error-message" role="alert">
              {errors.doctor}
            </span>
          )}
        </div>

        {/* Date and Time Row */}
        <div className="form-grid-2">
          {/* Appointment Date */}
          <div className="form-group">
            <label htmlFor="appointment-date">
              Appointment Date <span className="required-star">*</span>
            </label>
            <input
              id="appointment-date"
              type="date"
              min={todayDateString}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (touched.date) {
                  setErrors((p) => ({ ...p, date: validateField("date", e.target.value) }));
                }
              }}
              onBlur={() => handleBlur("date", date)}
              aria-required="true"
              aria-invalid={!!errors.date}
              aria-describedby={errors.date ? "date-error" : undefined}
              className={errors.date && touched.date ? "input-error" : ""}
              disabled={isSubmitting}
            />
            {errors.date && touched.date && (
              <span id="date-error" className="field-error-message" role="alert">
                {errors.date}
              </span>
            )}
          </div>

          {/* Appointment Time */}
          <div className="form-group">
            <label htmlFor="appointment-time">
              Appointment Time <span className="required-star">*</span>
            </label>
            <input
              id="appointment-time"
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                if (touched.time) {
                  setErrors((p) => ({ ...p, time: validateField("time", e.target.value) }));
                }
              }}
              onBlur={() => handleBlur("time", time)}
              aria-required="true"
              aria-invalid={!!errors.time}
              aria-describedby={errors.time ? "time-error" : undefined}
              className={errors.time && touched.time ? "input-error" : ""}
              disabled={isSubmitting}
            />
            {errors.time && touched.time && (
              <span id="time-error" className="field-error-message" role="alert">
                {errors.time}
              </span>
            )}
          </div>
        </div>

        {/* Reason for Appointment */}
        <div className="form-group">
          <label htmlFor="appointment-reason">
            Reason for Visit / Symptoms <span className="required-star">*</span>
          </label>
          <input
            id="appointment-reason"
            type="text"
            placeholder="e.g. Chronic back pain, cardiology routine follow up, fever"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (touched.reason) {
                setErrors((p) => ({ ...p, reason: validateField("reason", e.target.value) }));
              }
            }}
            onBlur={() => handleBlur("reason", reason)}
            aria-required="true"
            aria-invalid={!!errors.reason}
            aria-describedby={errors.reason ? "reason-error" : undefined}
            className={errors.reason && touched.reason ? "input-error" : ""}
            disabled={isSubmitting}
          />
          {errors.reason && touched.reason && (
            <span id="reason-error" className="field-error-message" role="alert">
              {errors.reason}
            </span>
          )}
        </div>

        <div className="form-actions-row">
          <button
            type="submit"
            className="primary-button submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner-icon" aria-hidden="true">⏳</span>
                Booking Appointment...
              </>
            ) : (
              "Book Appointment"
            )}
          </button>

          <Link to="/appointments" className="cancel-button">
            Cancel & Return
          </Link>
        </div>
      </form>
    </div>
  );
}

export default BookAppointment;
