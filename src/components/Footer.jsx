import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

// Policy & Information details for modal viewing
const policyDetails = {
  privacy: {
    title: "Patient Data Privacy Policy",
    icon: "🔒",
    content: [
      "MediCare Hospital Management System strictly adheres to international patient data security protocols (HIPAA & Digital Personal Data Protection Standards).",
      "All electronic medical records (EMR), diagnostic summaries, and prescription details are encrypted in transit and at rest.",
      "We never share, sell, or disclose your clinical or demographic details with third-party advertising or commercial entities without verified written consent.",
      "Patients possess the unalienable right to request a complete export or deletion of their historical clinical records at any time."
    ]
  },
  terms: {
    title: "Terms & Conditions of Hospital Service",
    icon: "📄",
    content: [
      "Consultation slots and appointment times are reserved in advance. Please arrive 15 minutes prior to scheduled slot for vitals assessment.",
      "Emergency triage takes immediate precedence over scheduled elective outpatient consultations.",
      "MediCare Hospital operates under strict zero-tolerance policies regarding verbal or physical abuse toward healthcare staff and attending physicians.",
      "Prescription medications must strictly be taken under guided supervision of registered MediCare medical practitioners."
    ]
  },
  rights: {
    title: "Patient Rights & Responsibilities Charter",
    icon: "⚖️",
    content: [
      "Right to humane, dignified, and culturally respectful care free from discrimination regardless of background, gender, or belief.",
      "Right to receive understandable information concerning diagnosis, treatment alternatives, risks, and expected clinical prognosis.",
      "Right to a second medical opinion from any specialist within or outside the MediCare clinical network.",
      "Responsibility to provide accurate medical history, existing medication disclosures, and known drug allergy details."
    ]
  },
  data: {
    title: "Clinical Data Protection & Security",
    icon: "🛡️",
    content: [
      "All system access requires role-based authentication (Doctor, Receptionist, or Patient) with audit logging.",
      "Automated automated database snapshots are securely managed with high-availability disaster recovery redundancy.",
      "Laboratory results and radiology imaging scans are verified by lead path-specialists before being released to patient dashboards.",
      "In the event of an identified security incident, affected patients are notified within 24 hours in compliance with national health guidelines."
    ]
  },
  about: {
    title: "About MediCare Hospital",
    icon: "🏥",
    content: [
      "MediCare Hospital Management System is a comprehensive, multi-specialty healthcare institution dedicated to providing excellence in patient-centric care.",
      "Established with a mission to combine compassionate clinical treatment with modern medical innovation, we host 350+ inpatient beds and 45 specialized outpatient departments.",
      "Equipped with advanced diagnostic laboratories, modular surgical suites, and a dedicated 24x7 trauma & emergency department.",
      "Accredited by NABH and compliant with global healthcare benchmarks, MediCare serves thousands of families each year with trusted healing."
    ]
  },
  waste: {
    title: "Bio-Medical Waste Compliance",
    icon: "♻️",
    content: [
      "MediCare is fully certified under the Bio-Medical Waste Management Rules, ensuring 100% segregated clinical disposal.",
      "Colour-coded containment procedures are maintained across all surgical theaters, outpatient cubicles, and pathology labs.",
      "Continuous air & water quality monitoring is carried out to guarantee an eco-friendly healthcare campus.",
      "Staff undergoes bi-annual occupational safety and infection control protocol training."
    ]
  }
};

// Department details for interactive specialty preview
const departmentDetails = {
  cardiology: {
    name: "Cardiology & Cardiac Surgery",
    icon: "❤️",
    doctors: "8 Specialists On-Duty",
    description: "Comprehensive cardiac care, including advanced coronary angioplasty, non-invasive imaging, electrophysiology, and open-heart surgical procedures."
  },
  neurology: {
    name: "Neurology & Neurosurgery",
    icon: "🧠",
    doctors: "6 Specialists On-Duty",
    description: "Dedicated stroke care unit, neuro-trauma interventions, endoscopic spine surgeries, and advanced neuro-rehabilitation facilities."
  },
  orthopaedics: {
    name: "Orthopaedics & Joint Care",
    icon: "🦴",
    doctors: "7 Specialists On-Duty",
    description: "State-of-the-art robotic joint replacements, sports injury arthroscopy, pediatric orthopedics, and complex fracture management."
  },
  oncology: {
    name: "Oncology (Cancer Care)",
    icon: "🎗️",
    doctors: "5 Specialists On-Duty",
    description: "Multidisciplinary tumor board reviews, targeted chemotherapy, precision radiation therapy, and surgical oncology."
  },
  medicine: {
    name: "General Medicine & Paediatrics",
    icon: "🩺",
    doctors: "12 Specialists On-Duty",
    description: "Primary diagnostic evaluations, management of chronic metabolic disorders, pediatric wellness, and immunizations."
  },
  pulmonology: {
    name: "Pulmonology & Critical Care",
    icon: "🫁",
    doctors: "5 Specialists On-Duty",
    description: "Advanced sleep studies, respiratory failure management, bronchoscopy, and Level-III Intensive Care Units (ICU)."
  }
};

export default function Footer() {
  const [activeModal, setActiveModal] = useState(null);
  const [activeDept, setActiveDept] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState(null);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes("@")) {
      setNewsletterStatus({ type: "error", message: "Please provide a valid email address." });
      return;
    }
    setNewsletterStatus({ type: "success", message: "Thank you! You have subscribed to MediCare health bulletins." });
    setNewsletterEmail("");
    setTimeout(() => setNewsletterStatus(null), 5000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <footer className="medicare-footer" role="contentinfo" aria-label="Hospital Footer">
        {/* Top Emergency & Quick Helpline Strip (Fortis-Inspired) */}
        <div className="footer-emergency-strip">
          <div className="footer-emergency-container">
            <div className="emergency-badge-item">
              <span className="emergency-pulse-icon" aria-hidden="true">🚨</span>
              <div className="emergency-details">
                <span className="emergency-label">24x7 Emergency & Trauma Helpline</span>
                <strong className="emergency-number">+91 98765 43210 / 1066</strong>
              </div>
            </div>

            <div className="emergency-divider" aria-hidden="true" />

            <div className="emergency-badge-item">
              <span className="emergency-phone-icon" aria-hidden="true">📞</span>
              <div className="emergency-details">
                <span className="emergency-label">Doctor Appointments & Enquiries</span>
                <strong className="emergency-number">1800-123-CARE (2273)</strong>
              </div>
            </div>

            <div className="emergency-divider" aria-hidden="true" />

            <div className="emergency-badge-item">
              <span className="emergency-mail-icon" aria-hidden="true">✉️</span>
              <div className="emergency-details">
                <span className="emergency-label">Patient Support Desk</span>
                <span className="emergency-text">care@medicarehospital.com</span>
              </div>
            </div>

            <div className="emergency-actions">
              <Link to="/appointments/new" className="footer-quick-book-btn">
                🗓️ Book Appointment
              </Link>
              <Link to="/doctors" className="footer-quick-doctor-btn">
                👨‍⚕️ Find Doctor
              </Link>
            </div>
          </div>
        </div>

        {/* Main 4-Column Footer Content */}
        <div className="footer-main-container">
          <div className="footer-four-columns">
            {/* Column 1: For Patients */}
            <div className="footer-column">
              <h3 className="footer-column-heading">
                <span>For Patients</span>
                <span className="heading-accent-bar" aria-hidden="true"></span>
              </h3>
              <ul className="footer-links-list">
                <li>
                  <Link to="/doctors" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Find a Doctor</span>
                  </Link>
                </li>
                <li>
                  <Link to="/appointments/new" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Book an Appointment</span>
                    <span className="footer-instant-pill">Instant</span>
                  </Link>
                </li>
                <li>
                  <Link to="/patients/new" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Patient Registration</span>
                  </Link>
                </li>
                <li>
                  <Link to="/patients" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Patient Directory</span>
                  </Link>
                </li>
                <li>
                  <Link to="/patient" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Patient Support & Health Portal</span>
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveModal(policyDetails.rights)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Patient Rights & Responsibilities</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 2: Centres of Excellence */}
            <div className="footer-column">
              <h3 className="footer-column-heading">
                <span>Centres of Excellence</span>
                <span className="heading-accent-bar" aria-hidden="true"></span>
              </h3>
              <ul className="footer-links-list">
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveDept(departmentDetails.cardiology)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Cardiology & Heart Care</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveDept(departmentDetails.neurology)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Neurology & Neuro Surgery</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveDept(departmentDetails.orthopaedics)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Orthopaedics & Joint Care</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveDept(departmentDetails.oncology)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Oncology & Cancer Care</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveDept(departmentDetails.medicine)}
                  >
                    <span className="link-bullet">›</span>
                    <span>General Medicine & Paediatrics</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveDept(departmentDetails.pulmonology)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Pulmonology & Critical Care</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Medical Services */}
            <div className="footer-column">
              <h3 className="footer-column-heading">
                <span>Medical Services</span>
                <span className="heading-accent-bar" aria-hidden="true"></span>
              </h3>
              <ul className="footer-links-list">
                <li>
                  <Link to="/doctors" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Doctor Consultation</span>
                  </Link>
                </li>
                <li>
                  <Link to="/appointments/new" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Health Check-ups & Screening</span>
                  </Link>
                </li>
                <li>
                  <Link to="/appointments" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Appointment Management</span>
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Clinical Operations Dashboard</span>
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveModal({
                      title: "24x7 Emergency & Trauma Unit",
                      icon: "🏥",
                      content: [
                        "Equipped with dedicated Level-1 trauma resuscitations, cardiac monitor bays, and high-flow ventilator beds.",
                        "Rapid-response surgical teams and round-the-clock emergency physicians.",
                        "Direct triage coordination with mobile ambulance paramedic fleets across the metropolitan area.",
                        "Direct Helpline: +91 98765 43210 (Direct Ambulance Dispatch)"
                      ]
                    })}
                  >
                    <span className="link-bullet">›</span>
                    <span>24x7 Emergency & Trauma Services</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveModal({
                      title: "Diagnostic Pathology & Imaging",
                      icon: "🔬",
                      content: [
                        "NABL Accredited multi-disciplinary laboratory services with automated sample processing.",
                        "State-of-the-art 3-Tesla MRI, 128-slice Dual Energy CT Scan, and digital digital radiography.",
                        "Fast-turnaround pathology reports directly visible through the patient portal."
                      ]
                    })}
                  >
                    <span className="link-bullet">›</span>
                    <span>Diagnostic Lab & Radiology</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Hospital & Policies */}
            <div className="footer-column">
              <h3 className="footer-column-heading">
                <span>Hospital & Policies</span>
                <span className="heading-accent-bar" aria-hidden="true"></span>
              </h3>
              <ul className="footer-links-list">
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveModal(policyDetails.about)}
                  >
                    <span className="link-bullet">›</span>
                    <span>About MediCare</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveModal(policyDetails.privacy)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Privacy Policy</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveModal(policyDetails.terms)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Terms & Conditions</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveModal(policyDetails.data)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Data Protection & Safety</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="footer-link-button"
                    onClick={() => setActiveModal(policyDetails.waste)}
                  >
                    <span className="link-bullet">›</span>
                    <span>Bio-Medical Waste Compliance</span>
                  </button>
                </li>
                <li>
                  <Link to="/login" className="footer-link">
                    <span className="link-bullet">›</span>
                    <span>Staff & Doctor Portal Login</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Middle Band: Hospital Brand, Accreditation & Newsletter */}
          <div className="footer-middle-band">
            <div className="footer-brand-summary">
              <div className="footer-logo">
                <span className="footer-brand-cross" aria-hidden="true">✚</span>
                <div className="footer-brand-text">
                  <span className="footer-brand-title">MediCare</span>
                  <span className="footer-brand-subtitle">Hospital Management System</span>
                </div>
              </div>
              <p className="footer-brand-tagline">
                Dedicated to clinical excellence, compassionate patient care, and modern healthcare administration. Providing advanced diagnostic and medical services since 2010.
              </p>
              <div className="footer-accreditation-row">
                <div className="accreditation-badge" title="National Accreditation Board for Hospitals">
                  <span className="badge-icon">🏅</span>
                  <span>NABH Accredited</span>
                </div>
                <div className="accreditation-badge" title="Joint Commission International Quality Standards">
                  <span className="badge-icon">🌐</span>
                  <span>JCI Standards</span>
                </div>
                <div className="accreditation-badge" title="ISO 9001:2026 Certified Facility">
                  <span className="badge-icon">🛡️</span>
                  <span>ISO 9001:2026</span>
                </div>
              </div>
            </div>

            {/* Newsletter Subscription Box */}
            <div className="footer-newsletter-card">
              <h4>Health & Wellness Bulletin</h4>
              <p>Subscribe for preventive health advisories, doctor talk schedules, and clinic updates.</p>
              <form className="footer-newsletter-form" onSubmit={handleNewsletterSubmit}>
                <div className="newsletter-input-group">
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    aria-label="Email address for health bulletin"
                    required
                  />
                  <button type="submit" className="newsletter-submit-btn">
                    Subscribe
                  </button>
                </div>
                {newsletterStatus && (
                  <p className={`newsletter-feedback ${newsletterStatus.type}`}>
                    {newsletterStatus.message}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Social Media & Address Information Bar */}
          <div className="footer-social-address-row">
            <div className="footer-campus-address">
              <span className="address-pin-icon" aria-hidden="true">📍</span>
              <span><strong>MediCare Central Hospital:</strong> 123 Health Avenue, Medical Enclave, Institutional Area, New Delhi - 110001</span>
            </div>

            <div className="footer-social-group">
              <span className="social-label">Connect with MediCare:</span>
              <div className="social-icon-links">
                <a href="#facebook" className="social-icon-btn" aria-label="MediCare Facebook" title="Facebook">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8v-6.93H7.5v-2.87H10V9.82c0-2.48 1.48-3.85 3.73-3.85 1.08 0 2.21.19 2.21.19v2.43H14.7c-1.23 0-1.61.76-1.61 1.54v1.87h2.74l-.44 2.87H13.1V21.8c4.56-.93 8-4.96 8-9.8z"/>
                  </svg>
                </a>
                <a href="#twitter" className="social-icon-btn" aria-label="MediCare X Twitter" title="X (Twitter)">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
                <a href="#linkedin" className="social-icon-btn" aria-label="MediCare LinkedIn" title="LinkedIn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0-.01-3.28 1.64 1.64 0 0 0 .01 3.28m1.4 9.74V9.93H5.06v8.57h2.8z"/>
                  </svg>
                </a>
                <a href="#youtube" className="social-icon-btn" aria-label="MediCare YouTube" title="YouTube Health Channel">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.26 5 12 5 12 5s-6.26 0-7.82.42A2.5 2.5 0 0 0 2.42 7.19 26.3 26.3 0 0 0 2 12a26.3 26.3 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.74 19 12 19 12 19s6.26 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26.3 26.3 0 0 0 22 12a26.3 26.3 0 0 0-.42-4.81zM9.75 15.02V8.98L15 12l-5.25 3.02z"/>
                  </svg>
                </a>
                <a href="#instagram" className="social-icon-btn" aria-label="MediCare Instagram" title="Instagram">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Copyright, Legal Disclaimer & Scroll To Top */}
          <div className="footer-bottom-bar">
            <div className="footer-copyright-wrap">
              <p className="footer-copyright-text">
                © {new Date().getFullYear()} <strong>MediCare Hospital Management System</strong>. All rights reserved.
              </p>
              <p className="footer-disclaimer-text">
                Designed in compliance with Fortis healthcare footer standards, maintaining authentic MediCare branding and clinical workflows. For medical emergencies, always call emergency services immediately.
              </p>
            </div>

            <div className="footer-bottom-actions">
              <button
                type="button"
                className="footer-scroll-top-btn"
                onClick={scrollToTop}
                title="Scroll back to top of page"
                aria-label="Scroll back to top"
              >
                <span>Back to Top</span>
                <span className="scroll-arrow" aria-hidden="true">↑</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive Policy Information Modal */}
      {activeModal && (
        <div className="footer-modal-backdrop" onClick={() => setActiveModal(null)} role="dialog" aria-modal="true">
          <div className="footer-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="footer-modal-header">
              <div className="modal-title-wrap">
                <span className="modal-icon">{activeModal.icon}</span>
                <h3>{activeModal.title}</h3>
              </div>
              <button
                type="button"
                className="footer-modal-close"
                onClick={() => setActiveModal(null)}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>
            <div className="footer-modal-body">
              {activeModal.content.map((point, idx) => (
                <div key={idx} className="modal-point-item">
                  <span className="point-bullet">✓</span>
                  <p>{point}</p>
                </div>
              ))}
            </div>
            <div className="footer-modal-footer">
              <button
                type="button"
                className="footer-modal-dismiss-btn"
                onClick={() => setActiveModal(null)}
              >
                Understood & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Department & Specialty Preview Modal */}
      {activeDept && (
        <div className="footer-modal-backdrop" onClick={() => setActiveDept(null)} role="dialog" aria-modal="true">
          <div className="footer-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="footer-modal-header">
              <div className="modal-title-wrap">
                <span className="modal-icon">{activeDept.icon}</span>
                <h3>Centre of Excellence: {activeDept.name}</h3>
              </div>
              <button
                type="button"
                className="footer-modal-close"
                onClick={() => setActiveDept(null)}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>
            <div className="footer-modal-body">
              <div className="dept-status-badge">
                <span className="live-dot-green"></span>
                <strong>{activeDept.doctors}</strong>
              </div>
              <p className="dept-description">{activeDept.description}</p>
              <div className="dept-quick-actions">
                <Link
                  to="/appointments/new"
                  className="primary-button"
                  onClick={() => setActiveDept(null)}
                >
                  📅 Book Appointment in this Department
                </Link>
                <Link
                  to="/doctors"
                  className="secondary-button"
                  onClick={() => setActiveDept(null)}
                >
                  👨‍⚕️ View Specialist Directory
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
