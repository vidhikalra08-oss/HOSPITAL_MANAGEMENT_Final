import React, { useState } from "react";
import Table from "../Table";

function AboutPage() {
  const [showClassroomTable, setShowClassroomTable] = useState(false);

  return (
    <div className="about-page">
      <div className="section-header-box">
        <h1>Project Information & Viva Guide</h1>
        <p>Comprehensive overview of Front End Engineering-II Project Evaluation-II architecture and syllabus mastery.</p>
      </div>

      {/* Evaluation Metadata Banner */}
      <section className="eval-meta-card">
        <div className="meta-grid">
          <div>
            <span className="meta-title">Project Name:</span>
            <strong>MediCare - Hospital Management System</strong>
          </div>
          <div>
            <span className="meta-title">Evaluation Stage:</span>
            <span className="badge-highlight">Project Evaluation-II</span>
          </div>
          <div>
            <span className="meta-title">Evaluation Date:</span>
            <strong>26 October 2026</strong>
          </div>
          <div>
            <span className="meta-title">Framework & Stack:</span>
            <strong>React 19 + Vite 8 + React Router v7</strong>
          </div>
        </div>
      </section>

      {/* Syllabus Demonstration Breakdown */}
      <section className="about-section">
        <h2>📚 Front End Engineering-II Syllabus Alignment</h2>
        <div className="syllabus-grid">
          <div className="syllabus-card">
            <span className="syllabus-number">01</span>
            <h3>Multi-Page SPA & React Router v7</h3>
            <p>
              Implemented declarative routing via <code>react-router-dom</code>. Features a persistent responsive sidebar,
              active-route indicators, dynamic breadcrumbs, nested layouts with <code>&lt;Outlet /&gt;</code>, and a custom 404 handler.
            </p>
          </div>

          <div className="syllabus-card">
            <span className="syllabus-number">02</span>
            <h3>Redux Toolkit (@reduxjs/toolkit) Global State</h3>
            <p>
              Implemented a centralized Redux store using <code>configureStore()</code>. Configured modular slices
              (<code>hospitalSlice</code>, <code>authSlice</code>) using <code>createSlice()</code> and <code>createAsyncThunk()</code>.
              Connected to React via <code>&lt;Provider store=&#123;store&#125;&gt;</code>, allowing components to consume and update state
              using <code>useSelector()</code> and <code>useDispatch()</code> with zero state duplication.
            </p>
          </div>

          <div className="syllabus-card">
            <span className="syllabus-number">03</span>
            <h3>Controlled Forms & Field-Level Validation</h3>
            <p>
              All inputs are fully controlled components. Built-in validation checks for required fields, regex phone verification (10 digits),
              age boundary tests (1-120), email formatting, and prevention of past appointment dates.
            </p>
          </div>

          <div className="syllabus-card">
            <span className="syllabus-number">04</span>
            <h3>Asynchronous Operations & Feedback</h3>
            <p>
              Simulates realistic client-server latency with loading states, spinner indicators, disabled buttons preventing double-submits,
              and inline toasts/alerts for success, warning, and error states.
            </p>
          </div>

          <div className="syllabus-card">
            <span className="syllabus-number">05</span>
            <h3>State Persistence (LocalStorage)</h3>
            <p>
              Data changes persist across browser refreshes via <code>useEffect</code> synchronizers. Includes a "Reset Demo Data" option
              allowing evaluators to easily restore the baseline evaluation dataset.
            </p>
          </div>

          <div className="syllabus-card">
            <span className="syllabus-number">06</span>
            <h3>Accessibility & Modern UI/UX</h3>
            <p>
              Follows accessibility principles: semantic HTML5 tags, <code>aria-invalid</code>, <code>aria-describedby</code>,
              skip-to-content links, modal focus traps, and keyboard navigation.
            </p>
          </div>
        </div>
      </section>

      {/* Viva Voce Questions & Answers */}
      <section className="about-section">
        <h2>🎓 Viva Voce Preparation & Architecture Defense</h2>
        <div className="faq-list">
          <details className="faq-item" open>
            <summary>
              <strong>Q1: Why was React Context API selected instead of Redux Toolkit?</strong>
            </summary>
            <div className="faq-answer">
              <p>
                <strong>Answer:</strong> For an outpatient clinic application with moderate state complexity (patients, doctors, appointments,
                and calculated metrics), React's built-in <strong>Context API</strong> combined with <code>useReducer</code>/<code>useState</code> provides
                a clean, lightweight solution without adding 50+ KB of external Redux dependencies or action-creator boilerplate. It keeps the
                bundle fast, maintains idiomatic React patterns, and directly demonstrates core React state architecture required by the syllabus.
              </p>
            </div>
          </details>

          <details className="faq-item">
            <summary>
              <strong>Q2: How are duplicate submissions prevented in the registration and booking forms?</strong>
            </summary>
            <div className="faq-answer">
              <p>
                <strong>Answer:</strong> Each form maintains an <code>isSubmitting</code> boolean state. When the submit handler triggers,
                <code>isSubmitting</code> is set to <code>true</code> immediately. The submit button is disabled and its label switches to show an
                animated spinner (e.g., <em>"Registering Patient..."</em>). Furthermore, form validation executes synchronously before any network
                delay, blocking invalid submissions without sending duplicate payloads.
              </p>
            </div>
          </details>

          <details className="faq-item">
            <summary>
              <strong>Q3: How is date validation implemented to prevent booking appointments in the past?</strong>
            </summary>
            <div className="faq-answer">
              <p>
                <strong>Answer:</strong> We enforce two levels of defense:
              </p>
              <ol>
                <li><strong>HTML5 attribute:</strong> <code>min={todayDateString}</code> is set on the <code>&lt;input type="date"&gt;</code> element to disable past dates in the native calendar picker.</li>
                <li><strong>JavaScript comparison:</strong> During form submission and on input blur, <code>new Date(selectedDate)</code> is compared against <code>new Date(today)</code>. If the selected date is chronologically before today, an explicit accessible error message is rendered and submission is halted.</li>
              </ol>
            </div>
          </details>

          <details className="faq-item">
            <summary>
              <strong>Q4: How did you ensure working features from Evaluation-I were not broken?</strong>
            </summary>
            <div className="faq-answer">
              <p>
                <strong>Answer:</strong> The component architecture was deliberately enhanced using <em>default fallback parameters</em>.
                For instance, <code>RegisterPatient(&#123; addPatient &#125;)</code> and <code>PatientList(&#123; patients, deletePatient, updatePatient &#125;)</code>
                can still be supplied with props directly (as in Evaluation-I), but will automatically fall back to <code>useHospital()</code> if
                props are omitted. All existing CSS classes (<code>.sidebar</code>, <code>.cards</code>, <code>.status.pending</code>, etc.) and
                data model structures were preserved and extended.
              </p>
            </div>
          </details>

          <details className="faq-item">
            <summary>
              <strong>Q5: How is role-based authentication implemented for Doctor, Patient, and Receptionist?</strong>
            </summary>
            <div className="faq-answer">
              <p>
                <strong>Answer:</strong> We implemented <code>POST /api/auth/login</code> accepting <code>&#123; username, password, role &#125;</code>.
                The backend verifies credentials against the persistent database and enforces role checks (e.g., a patient account cannot log in as a doctor).
                Upon authentication, a session token is issued and stored in <code>localStorage</code> via <code>AuthContext</code>.
                Users are automatically redirected to their role-specific portals: Doctor to <code>/doctor</code> (consultation queue),
                Patient to <code>/patient</code> (personal health records & visits), and Receptionist to <code>/dashboard</code> (clinic administration).
              </p>
            </div>
          </details>

          <details className="faq-item">
            <summary>
              <strong>Q6: How does the frontend communicate with real backend APIs?</strong>
            </summary>
            <div className="faq-answer">
              <p>
                <strong>Answer:</strong> We implemented a centralized API client in <code>services/api.js</code> that uses native <code>fetch</code>
                with automatic authorization token headers. In development, Vite's proxy forwards requests from <code>/api/*</code> to the Express
                server on port 5000, eliminating CORS issues and keeping sensitive backend routing hidden from public code.
              </p>
            </div>
          </details>
        </div>
      </section>

      {/* Preserved Classroom Exercise Component */}
      <section className="about-section">
        <div className="section-header-row">
          <div>
            <h2>🧪 Preserved Component Reference: Table.jsx</h2>
            <p>Original Evaluation-I classroom component demonstrating JSX table rendering and conditional formatting.</p>
          </div>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setShowClassroomTable(!showClassroomTable)}
          >
            {showClassroomTable ? "Hide Classroom Table" : "Show Classroom Table"}
          </button>
        </div>

        {showClassroomTable && (
          <div className="classroom-table-container">
            <p className="table-note">
              <em>Note:</em> Rows with marks &le; 15 highlight in red according to original logic.
            </p>
            <Table />
          </div>
        )}
      </section>
    </div>
  );
}

export default AboutPage;
