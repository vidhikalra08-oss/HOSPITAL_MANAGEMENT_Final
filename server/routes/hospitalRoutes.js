import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import {
  listPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  listDoctors,
  getDoctorById,
  createDoctor,
  deleteDoctor,
  listAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  deleteAppointment,
  getDashboardStats,
  resetSystemData,
  healthCheck
} from "../controllers/hospitalController.js";

const router = Router();

// Health & public overview stats
router.get("/health", healthCheck);
router.get("/dashboard/stats", getDashboardStats);

// Doctors
router.get("/doctors", listDoctors);
router.get("/doctors/:id", getDoctorById);
router.post("/doctors", authenticate, createDoctor);
router.delete("/doctors/:id", authenticate, deleteDoctor);

// Patients (protected)
router.get("/patients", authenticate, listPatients);
router.get("/patients/:id", authenticate, getPatientById);
router.post("/patients", authenticate, createPatient);
router.put("/patients/:id", authenticate, updatePatient);
router.delete("/patients/:id", authenticate, deletePatient);

// Appointments (protected)
router.get("/appointments", authenticate, listAppointments);
router.get("/appointments/:id", authenticate, getAppointmentById);
router.post("/appointments", authenticate, createAppointment);
router.patch("/appointments/:id/status", authenticate, updateAppointmentStatus);
router.delete("/appointments/:id", authenticate, deleteAppointment);

// System reset (protected)
router.post("/system/reset", authenticate, resetSystemData);

export default router;
