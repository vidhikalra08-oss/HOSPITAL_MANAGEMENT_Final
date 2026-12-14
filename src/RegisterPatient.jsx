import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useHospital from "./context/useHospital";

function RegisterPatient({ addPatient: propAddPatient }) {
  const context = useHospital();
  const navigate = useNavigate();
  // Fall back to context addPatient if prop is not supplied
  const handleAddPatient = propAddPatient || context.addPatient;

  // Form input states
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    phone: "",
    email: "",
    address: "",
    medicalHistory: ""
  });

  // Validation error states (field-specific)
  const [errors, setErrors] = useState({});
  // Touched state to only show errors after user interacts or submits
  const [touched, setTouched] = useState({});
  // Async submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [lastRegisteredName, setLastRegisteredName] = useState("");
  const [submissionError, setSubmissionError] = useState("");

  // Real-time field validator
  function validateField(fieldName, value) {
    let error = "";
    switch (fieldName) {
      case "name":
        if (!value || !value.trim()) {
          error = "Patient full name is required.";
        } else if (value.trim().length < 2) {
          error = "Name must be at least 2 characters long.";
        } else if (!/^[a-zA-Z\s.'-]+$/.test(value.trim())) {
          error = "Name can only contain alphabetic letters and spaces.";
        }
        break;

      case "age":
        if (!value || value === "") {
          error = "Patient age is required.";
        } else {
          const num = Number(value);
          if (isNaN(num) || !Number.isInteger(num)) {
            error = "Age must be a valid whole number.";
          } else if (num < 1 || num > 120) {
            error = "Age must be between 1 and 120 years.";
          }
        }
        break;

      case "gender":
        if (!value) {
          error = "Please select a gender.";
        }
        break;

      case "phone":
        if (!value || !value.trim()) {
          error = "10-digit phone number is required.";
        } else if (!/^[0-9]{10}$/.test(value.trim())) {
          error = "Phone number must be exactly 10 digits (0-9).";
        }
        break;

      case "email":
        if (value && value.trim()) {
          // RFC-compliant email regex
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
            error = "Please enter a valid email address (e.g., patient@example.com).";
          }
        }
        break;

      case "address":
        if (!value || !value.trim()) {
          error = "Residential address is required.";
        } else if (value.trim().length < 5) {
          error = "Address must be at least 5 characters long.";
        } else if (!/^[a-zA-Z0-9\s,./#()'-]+$/.test(value.trim())) {
          error = "Address contains invalid characters.";
        }
        break;

      default:
        break;
    }
    return error;
  }

  // Handle change with real-time validation
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  }

  // Validate entire form
  function validateAll() {
    const newErrors = {};
    Object.keys(formData).forEach((field) => {
      const err = validateField(field, formData[field]);
      if (err) newErrors[field] = err;
    });
    setErrors(newErrors);
    setTouched({
      name: true,
      age: true,
      gender: true,
      phone: true,
      email: true,
      address: true,
      medicalHistory: true
    });
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmissionError("");

    const isValid = validateAll();
    if (!isValid) {
      setSubmissionError("Please correct the highlighted form errors before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const newPatient = {
        name: formData.name.trim(),
        age: String(formData.age),
        gender: formData.gender,
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        medicalHistory: formData.medicalHistory.trim() || "No specific medical history noted"
      };

      // Call context or prop handler
      const result = await handleAddPatient(newPatient);

      if (result && result.success === false) {
        throw new Error(result.error || "Failed to register patient.");
      }

      setLastRegisteredName(formData.name.trim());
      setSubmitSuccess(true);

      // Reset form
      setFormData({
        name: "",
        age: "",
        gender: "Male",
        phone: "",
        email: "",
        address: "",
        medicalHistory: ""
      });
      setErrors({});
      setTouched({});
    } catch (err) {
      setSubmissionError(err.message || "An error occurred during registration. User entered details have been preserved.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="registration-container">
      <div className="page-header-box">
        <h1>Register Patient</h1>
        <p>Register a new hospital outpatient record with full contact and clinical details.</p>
      </div>

      {/* Success banner */}
      {submitSuccess && (
        <div className="form-alert form-alert-success" role="alert">
          <div className="alert-text">
            <strong>✅ Patient Registered Successfully!</strong>
            <p>"{lastRegisteredName}" has been added to the hospital directory.</p>
          </div>
          <div className="alert-actions">
            <button
              type="button"
              className="btn-sm primary-button"
              onClick={() => navigate("/patients")}
            >
              View in Patient Directory &rarr;
            </button>
            <button
              type="button"
              className="btn-sm secondary-button"
              onClick={() => setSubmitSuccess(false)}
            >
              Register Another
            </button>
          </div>
        </div>
      )}

      {/* Top-level submission error banner */}
      {submissionError && (
        <div className="form-alert form-alert-error" role="alert">
          <strong>⚠️ Submission Blocked:</strong> {submissionError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="hospital-form">
        <div className="form-grid-2">
          {/* Patient Name */}
          <div className="form-group">
            <label htmlFor="patient-name">
              Patient Full Name <span className="required-star">*</span>
            </label>
            <input
              id="patient-name"
              type="text"
              name="name"
              placeholder="e.g. Aarav Sharma"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-required="true"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
              className={errors.name && touched.name ? "input-error" : ""}
              disabled={isSubmitting}
            />
            {errors.name && touched.name && (
              <span id="name-error" className="field-error-message" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          {/* Age */}
          <div className="form-group">
            <label htmlFor="patient-age">
              Age (Years) <span className="required-star">*</span>
            </label>
            <input
              id="patient-age"
              type="number"
              name="age"
              placeholder="e.g. 34"
              min="1"
              max="120"
              value={formData.age}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-required="true"
              aria-invalid={!!errors.age}
              aria-describedby={errors.age ? "age-error" : undefined}
              className={errors.age && touched.age ? "input-error" : ""}
              disabled={isSubmitting}
            />
            {errors.age && touched.age && (
              <span id="age-error" className="field-error-message" role="alert">
                {errors.age}
              </span>
            )}
          </div>
        </div>

        <div className="form-grid-2">
          {/* Gender */}
          <div className="form-group">
            <label htmlFor="patient-gender">
              Gender <span className="required-star">*</span>
            </label>
            <select
              id="patient-gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isSubmitting}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Phone */}
          <div className="form-group">
            <label htmlFor="patient-phone">
              10-Digit Phone Number <span className="required-star">*</span>
            </label>
            <input
              id="patient-phone"
              type="tel"
              name="phone"
              placeholder="e.g. 9876543210"
              maxLength="10"
              value={formData.phone}
              onChange={(e) => {
                // Ensure only digits can be typed
                const val = e.target.value.replace(/\D/g, "");
                setFormData((p) => ({ ...p, phone: val }));
                if (touched.phone) {
                  setErrors((p) => ({ ...p, phone: validateField("phone", val) }));
                }
              }}
              onBlur={handleBlur}
              aria-required="true"
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              className={errors.phone && touched.phone ? "input-error" : ""}
              disabled={isSubmitting}
            />
            {errors.phone && touched.phone && (
              <span id="phone-error" className="field-error-message" role="alert">
                {errors.phone}
              </span>
            )}
          </div>
        </div>

        <div className="form-grid-2">
          {/* Email Address */}
          <div className="form-group">
            <label htmlFor="patient-email">
              Email Address <small className="optional-tag">(Optional)</small>
            </label>
            <input
              id="patient-email"
              type="email"
              name="email"
              placeholder="e.g. patient@example.com"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={errors.email && touched.email ? "input-error" : ""}
              disabled={isSubmitting}
            />
            {errors.email && touched.email && (
              <span id="email-error" className="field-error-message" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          {/* Address */}
          <div className="form-group">
            <label htmlFor="patient-address">
              Residential Address <span className="required-star">*</span>
            </label>
            <input
              id="patient-address"
              type="text"
              name="address"
              placeholder="e.g. Flat 302, Sunrise Towers, New Delhi"
              value={formData.address}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-required="true"
              aria-invalid={!!errors.address}
              aria-describedby={errors.address ? "address-error" : undefined}
              className={errors.address && touched.address ? "input-error" : ""}
              disabled={isSubmitting}
            />
            {errors.address && touched.address && (
              <span id="address-error" className="field-error-message" role="alert">
                {errors.address}
              </span>
            )}
          </div>
        </div>

        {/* Medical Notes */}
        <div className="form-group">
          <label htmlFor="patient-medical">
            Medical History / Symptoms / Allergies <small className="optional-tag">(Optional)</small>
          </label>
          <textarea
            id="patient-medical"
            name="medicalHistory"
            rows="3"
            placeholder="e.g. Known drug allergies (Penicillin), diabetic, hypertension, reason for consultation"
            value={formData.medicalHistory}
            onChange={handleChange}
            disabled={isSubmitting}
          />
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
                Registering Patient...
              </>
            ) : (
              "Register Patient"
            )}
          </button>

          <Link to="/patients" className="cancel-button">
            Cancel & Return
          </Link>
        </div>
      </form>
    </div>
  );
}

export default RegisterPatient;
