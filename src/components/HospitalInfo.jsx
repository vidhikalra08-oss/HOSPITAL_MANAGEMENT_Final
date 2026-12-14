import React, { useState } from "react";
import "./HospitalInfo.css";

const faqs = [
  {
    question: "How can I book an appointment?",
    answer: "Open the Book Appointment section, enter the patient details, select a specialist doctor and choose an available appointment date."
  },
  {
    question: "How can I register as a patient?",
    answer: "Open Register Patient from the navigation menu and complete the registration form with the required contact and clinical information."
  },
  {
    question: "How can I find a doctor?",
    answer: "Visit the Doctor Directory to view all available specialist doctors, their departments, consultation timings, and schedules."
  },
  {
    question: "How can I check my appointments?",
    answer: "Open the Appointments section to review your current appointment records, scheduled dates, and real-time status updates."
  }
];

function HospitalInfo() {
  const [openFAQ, setOpenFAQ] = useState(null);
  const [question, setQuestion] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    if (!question.trim()) return;
    setSubmitted(true);
    setQuestion("");
  }

  return (
    <div className="hospital-info">
      {/* FAQ and Ask Us Section */}
      <section className="hospital-help">
        <div className="hospital-ask">
          <h2>Feel Free to Ask Us</h2>
          <p className="hospital-section-description">
            Have a question about our hospital services or outpatient departments?
            Send us your query or review common answers below.
          </p>

          <form className="hospital-question-form" onSubmit={handleSubmit}>
            <label htmlFor="hospital-question">
              Ask your question
            </label>

            <textarea
              id="hospital-question"
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value);
                setSubmitted(false);
              }}
              placeholder="Type your question here..."
              rows={4}
              required
            />

            <button type="submit">
              Submit Question
            </button>

            {submitted && (
              <p className="hospital-success" role="status">
                Your question has been recorded. Our patient desk will address it shortly.
              </p>
            )}
          </form>
        </div>

        <div className="hospital-faq">
          <h2>Frequently Asked Questions</h2>

          {faqs.map((faq, index) => (
            <div className="hospital-faq-item" key={faq.question}>
              <button
                type="button"
                className="hospital-faq-question"
                aria-expanded={openFAQ === index}
                onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
              >
                <span>{faq.question}</span>
                <span>{openFAQ === index ? "−" : "+"}</span>
              </button>

              {openFAQ === index && (
                <p className="hospital-faq-answer">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default HospitalInfo;
