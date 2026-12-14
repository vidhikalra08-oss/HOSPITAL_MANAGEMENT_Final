import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { HospitalProvider } from "./context/HospitalContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Overview from "./pages/Overview";
import Dashboard from "./pages/Dashboard";
import PatientList from "./PatientList";
import RegisterPatient from "./RegisterPatient";
import Appointments from "./Appointments";
import BookAppointment from "./BookAppointment";
import DoctorsPage from "./pages/DoctorsPage";

import LoginPage from "./pages/LoginPage";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientDashboard from "./pages/PatientDashboard";
import NotFoundPage from "./pages/NotFoundPage";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <HospitalProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              {/* Project Overview / Portfolio Landing */}
              <Route index element={<Overview />} />

              {/* Role-Based Login & Protected Portals */}
              <Route path="login" element={<LoginPage />} />
              <Route
                path="dashboard"
                element={
                  <ProtectedRoute allowedRoles={["Receptionist"]}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctor"
                element={
                  <ProtectedRoute allowedRoles={["Doctor"]}>
                    <DoctorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="patient"
                element={
                  <ProtectedRoute allowedRoles={["Patient"]}>
                    <PatientDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Patient Management */}
              <Route
                path="patients"
                element={
                  <ProtectedRoute allowedRoles={["Receptionist", "Doctor"]}>
                    <PatientList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="patients/new"
                element={
                  <ProtectedRoute allowedRoles={["Receptionist"]}>
                    <RegisterPatient />
                  </ProtectedRoute>
                }
              />

              {/* Appointment Management */}
              <Route
                path="appointments"
                element={
                  <ProtectedRoute allowedRoles={["Receptionist", "Doctor", "Patient"]}>
                    <Appointments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="appointments/new"
                element={
                  <ProtectedRoute allowedRoles={["Receptionist", "Patient"]}>
                    <BookAppointment />
                  </ProtectedRoute>
                }
              />

              {/* Doctor Management */}
              <Route
                path="doctors"
                element={
                  <ProtectedRoute allowedRoles={["Receptionist", "Doctor", "Patient"]}>
                    <DoctorsPage />
                  </ProtectedRoute>
                }
              />

              {/* Custom 404 Not Found Page */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </HospitalProvider>
    </AuthProvider>
  );
}

export default App;
