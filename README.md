# 🏥 MediCare - Hospital Management System
**Front End Engineering-II | Project Evaluation-II**

A modern, responsive Hospital Management System built with **React 19**, **Vite 8**, **React Router v7**, and **Redux Toolkit (`@reduxjs/toolkit`)** for state management. Features role-based access for Receptionists, Doctors, and Patients, live metric dashboards, accessible controlled forms with validation, patient registration, appointment scheduling, and a Fortis Hospitals-inspired healthcare footer.

---

## 🚀 Key Features

* **Redux Toolkit State Management**: Centralized store (`src/redux/store.js`) with modular slices (`hospitalSlice.js` and `authSlice.js`) using `configureStore()`, `createSlice()`, and `createAsyncThunk()`. Zero duplicate state.
* **Role-Based Portals**:
  * **Receptionist Portal**: Clinic dashboard, patient directory management, appointment approvals/cancellations, and system statistics.
  * **Doctor Portal**: Specialist assigned queue (`/doctor`), patient review, and consultation status updates.
  * **Patient Portal**: Medical history overview, scheduled appointments, and emergency assistance.
* **Patient & Appointment Operations**:
  * Patient Registration with regex phone validation (10 digits), age checks, and medical history.
  * Appointment Booking with anti-past-date validation and specialist availability selection.
  * Real-time search and filter across patient and appointment tables.
* **State Persistence & Resilience**:
  * LocalStorage caching (`medicare_patients_v2`, `medicare_doctors_v2`, `medicare_appointments_v2`, `medicare_auth_session`).
  * Graceful fallback when the backend API server on port 5000 is offline.
* **Modern Healthcare Footer**:
  * 4-column responsive layout inspired by Fortis Hospitals.
  * 24x7 Emergency helpline banner, accreditation badges (NABH, JCI, ISO), interactive policy modals, and newsletter subscription.

---

## 🛠️ Tech Stack

* **Frontend Framework**: React 19 (`react`, `react-dom`)
* **State Management**: Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
* **Routing**: React Router v7 (`react-router-dom`)
* **Build Tool**: Vite 8
* **Styling**: Modern CSS3 (Variables, Flexbox, Grid, Responsive Media Queries)

---

## 📦 How to Install and Run

### 1. Extract and Navigate
Unzip the project archive and open the project directory in your terminal or VS Code:
```bash
cd MediCare-Hospital-Management-System
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```
Open the local URL displayed in the terminal (usually `http://localhost:5173`).

### 4. Build for Production
```bash
npm run build
```

---

## 🔐 Demo Accounts / Role Switching

Use the **Role Login Portal** (`/login`) or click **Switch Role** in the navbar:
* **Receptionist**: `receptionist` / `admin123` (Access to all hospital records & settings)
* **Doctor**: `dr.mehta` / `doctor123` (Access to cardiology consultation queue)
* **Patient**: `aarav` / `patient123` (Access to personal patient health portal)

---

## 📁 Project Structure

```
├── public/                 # Static assets (favicons, SVG icons)
├── src/
│   ├── assets/             # Brand logos and images
│   ├── components/         # Reusable UI components
│   │   ├── ConfirmModal.jsx
│   │   ├── Footer.jsx      # Fortis-inspired 4-column footer
│   │   ├── Footer.css
│   │   ├── HospitalInfo.jsx
│   │   ├── HospitalInfo.css
│   │   ├── Layout.jsx      # Nested layout with Sidebar and Navbar
│   │   ├── Navbar.jsx
│   │   ├── Notification.jsx
│   │   └── Sidebar.jsx
│   ├── context/            # Backward-compatible Context bridges
│   │   ├── AuthContext.jsx
│   │   ├── HospitalContext.jsx
│   │   ├── useAuth.js      # Redux auth hook
│   │   └── useHospital.js  # Redux hospital hook
│   ├── pages/              # Primary route views
│   │   ├── AboutPage.jsx   # Project & Viva defense notes
│   │   ├── Dashboard.jsx   # Hospital operational dashboard
│   │   ├── DoctorDashboard.jsx
│   │   ├── DoctorsPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── Overview.jsx    # Home page landing
│   │   └── PatientDashboard.jsx
│   ├── redux/              # Redux Toolkit Global State
│   │   ├── slices/
│   │   │   ├── authSlice.js
│   │   │   └── hospitalSlice.js
│   │   └── store.js
│   ├── services/
│   │   └── api.js          # Centralized fetch API client
│   ├── App.css
│   ├── App.jsx
│   ├── Appointments.jsx
│   ├── BookAppointment.jsx
│   ├── index.css
│   ├── main.jsx            # Redux Provider entry point
│   ├── PatientList.jsx
│   ├── RegisterPatient.jsx
│   └── Table.jsx
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```
