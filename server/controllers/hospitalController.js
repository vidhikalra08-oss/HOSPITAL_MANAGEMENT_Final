import crypto from "node:crypto";
import { getDb } from "../config/db.js";
import { resetAndSeed } from "../seedData.js";

function mapPatientRow(row) {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    gender: row.gender,
    phone: row.phone,
    email: row.email || "",
    address: row.address,
    medicalHistory: row.medical_history || "None reported",
    registeredAt: row.registered_at
  };
}

function mapDoctorRow(row) {
  return {
    id: row.id,
    name: row.name,
    fullName: row.full_name,
    department: row.department,
    experience: row.experience,
    schedule: row.schedule,
    room: row.room,
    contact: row.contact || "",
    status: row.status
  };
}

function mapAppointmentRow(row) {
  return {
    id: row.id,
    patient: row.patient,
    doctor: row.doctor,
    date: row.date,
    time: row.time,
    reason: row.reason || "General Consultation",
    status: row.status,
    createdAt: row.created_at
  };
}

// --- Patients ---

export function listPatients(req, res) {
  const db = getDb();
  const search = typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : "";

  let rows = db.prepare("SELECT * FROM patients ORDER BY registered_at DESC, rowid DESC").all();
  if (search) {
    rows = rows.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.phone.includes(search) ||
        p.address.toLowerCase().includes(search) ||
        p.id.toLowerCase().includes(search)
    );
  }

  return res.json({ success: true, data: rows.map(mapPatientRow) });
}

export function getPatientById(req, res) {
  const db = getDb();
  const row = db.prepare("SELECT * FROM patients WHERE id = ?").get(req.params.id);
  if (!row) {
    return res.status(404).json({ success: false, message: "Patient not found." });
  }
  return res.json({ success: true, data: mapPatientRow(row) });
}

export function createPatient(req, res) {
  const { name, age, gender, phone, email, address, medicalHistory } = req.body || {};
  if (!name || !age || !phone || !address) {
    return res.status(400).json({
      success: false,
      message: "Name, age, phone, and address are required."
    });
  }

  const db = getDb();
  const id = req.body.id || `PAT-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
  const registeredAt = new Date().toISOString().split("T")[0];

  db.prepare(`
    INSERT INTO patients (id, name, age, gender, phone, email, address, medical_history, registered_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(name).trim(),
    String(age).trim(),
    gender || "Other",
    String(phone).trim(),
    email ? String(email).trim() : "",
    String(address).trim(),
    medicalHistory ? String(medicalHistory).trim() : "None reported",
    registeredAt
  );

  const created = db.prepare("SELECT * FROM patients WHERE id = ?").get(id);
  return res.status(201).json({ success: true, data: mapPatientRow(created) });
}

export function updatePatient(req, res) {
  const db = getDb();
  const existing = db.prepare("SELECT * FROM patients WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: "Patient not found." });
  }

  const {
    name = existing.name,
    age = existing.age,
    gender = existing.gender,
    phone = existing.phone,
    email = existing.email,
    address = existing.address,
    medicalHistory = existing.medical_history
  } = req.body || {};

  db.prepare(`
    UPDATE patients
    SET name = ?, age = ?, gender = ?, phone = ?, email = ?, address = ?, medical_history = ?
    WHERE id = ?
  `).run(
    String(name).trim(),
    String(age).trim(),
    gender,
    String(phone).trim(),
    email ? String(email).trim() : "",
    String(address).trim(),
    medicalHistory ? String(medicalHistory).trim() : "None reported",
    req.params.id
  );

  const updated = db.prepare("SELECT * FROM patients WHERE id = ?").get(req.params.id);
  return res.json({ success: true, data: mapPatientRow(updated) });
}

export function deletePatient(req, res) {
  const db = getDb();
  const result = db.prepare("DELETE FROM patients WHERE id = ?").run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: "Patient not found." });
  }
  return res.json({ success: true, message: "Patient removed." });
}

// --- Doctors ---

export function listDoctors(req, res) {
  const db = getDb();
  const dept = typeof req.query.department === "string" ? req.query.department.trim() : "";

  const rows =
    dept && dept !== "All"
      ? db.prepare("SELECT * FROM doctors WHERE department = ? ORDER BY rowid ASC").all(dept)
      : db.prepare("SELECT * FROM doctors ORDER BY rowid ASC").all();

  return res.json({ success: true, data: rows.map(mapDoctorRow) });
}

export function getDoctorById(req, res) {
  const db = getDb();
  const row = db.prepare("SELECT * FROM doctors WHERE id = ?").get(req.params.id);
  if (!row) {
    return res.status(404).json({ success: false, message: "Doctor not found." });
  }
  return res.json({ success: true, data: mapDoctorRow(row) });
}

export function createDoctor(req, res) {
  const { name, fullName, department, experience, schedule, room, contact, status } = req.body || {};
  if (!name || !department) {
    return res.status(400).json({
      success: false,
      message: "Doctor name and department are required."
    });
  }

  const db = getDb();
  const id = req.body.id || `DOC-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;

  db.prepare(`
    INSERT INTO doctors (id, name, full_name, department, experience, schedule, room, contact, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(name).trim(),
    fullName ? String(fullName).trim() : String(name).trim(),
    String(department).trim(),
    experience || "10 years",
    schedule || "Mon - Fri (09:00 AM - 02:00 PM)",
    room || "OPD Ward A",
    contact || "",
    status || "Available"
  );

  const created = db.prepare("SELECT * FROM doctors WHERE id = ?").get(id);
  return res.status(201).json({ success: true, data: mapDoctorRow(created) });
}

export function deleteDoctor(req, res) {
  const db = getDb();
  const result = db.prepare("DELETE FROM doctors WHERE id = ?").run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: "Doctor not found." });
  }
  return res.json({ success: true, message: "Doctor removed." });
}

// --- Appointments ---

export function listAppointments(req, res) {
  const db = getDb();
  const doctor = typeof req.query.doctor === "string" ? req.query.doctor.trim() : "";
  const patient = typeof req.query.patient === "string" ? req.query.patient.trim() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "";

  let rows = db.prepare("SELECT * FROM appointments ORDER BY rowid DESC").all();
  if (doctor) {
    rows = rows.filter((a) => a.doctor.toLowerCase() === doctor.toLowerCase());
  }
  if (patient) {
    rows = rows.filter((a) => a.patient.toLowerCase() === patient.toLowerCase());
  }
  if (status && status !== "All") {
    rows = rows.filter((a) => a.status.toLowerCase() === status.toLowerCase());
  }

  return res.json({ success: true, data: rows.map(mapAppointmentRow) });
}

export function getAppointmentById(req, res) {
  const db = getDb();
  const row = db.prepare("SELECT * FROM appointments WHERE id = ?").get(req.params.id);
  if (!row) {
    return res.status(404).json({ success: false, message: "Appointment not found." });
  }
  return res.json({ success: true, data: mapAppointmentRow(row) });
}

export function createAppointment(req, res) {
  const { patient, doctor, date, time, reason, status } = req.body || {};
  if (!patient || !doctor || !date || !time) {
    return res.status(400).json({
      success: false,
      message: "Patient, doctor, date, and time are required."
    });
  }

  const db = getDb();
  const id = req.body.id || `APT-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
  const createdAt = new Date().toISOString().split("T")[0];
  const validStatus = ["Pending", "Confirmed", "Completed"].includes(status) ? status : "Pending";

  db.prepare(`
    INSERT INTO appointments (id, patient, doctor, date, time, reason, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(patient).trim(),
    String(doctor).trim(),
    String(date).trim(),
    String(time).trim(),
    reason ? String(reason).trim() : "General Consultation",
    validStatus,
    createdAt
  );

  const created = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id);
  return res.status(201).json({ success: true, data: mapAppointmentRow(created) });
}

export function updateAppointmentStatus(req, res) {
  const { status } = req.body || {};
  if (!["Pending", "Confirmed", "Completed"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid status. Must be Pending, Confirmed, or Completed."
    });
  }

  const db = getDb();
  const result = db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(status, req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: "Appointment not found." });
  }

  const updated = db.prepare("SELECT * FROM appointments WHERE id = ?").get(req.params.id);
  return res.json({ success: true, data: mapAppointmentRow(updated) });
}

export function deleteAppointment(req, res) {
  const db = getDb();
  const result = db.prepare("DELETE FROM appointments WHERE id = ?").run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, message: "Appointment not found." });
  }
  return res.json({ success: true, message: "Appointment removed." });
}

// --- Dashboard & System ---

export function getDashboardStats(req, res) {
  const db = getDb();
  const totalPatients = db.prepare("SELECT COUNT(*) AS count FROM patients").get().count;
  const totalDoctors = db.prepare("SELECT COUNT(*) AS count FROM doctors").get().count;
  const appointments = db.prepare("SELECT status, date FROM appointments").all();

  const pendingAppointments = appointments.filter((a) => a.status === "Pending").length;
  const confirmedAppointments = appointments.filter((a) => a.status === "Confirmed").length;
  const completedAppointments = appointments.filter((a) => a.status === "Completed").length;
  const todayAppointments = appointments.filter((a) => a.date === "2026-10-26").length;

  return res.json({
    success: true,
    data: {
      totalPatients,
      totalDoctors,
      totalAppointments: appointments.length,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      todayAppointments
    }
  });
}

export function resetSystemData(req, res) {
  const db = getDb();
  resetAndSeed(db);
  return res.json({
    success: true,
    message: "Database reset to baseline demo dataset.",
    data: {
      patients: db.prepare("SELECT * FROM patients").all().map(mapPatientRow),
      doctors: db.prepare("SELECT * FROM doctors").all().map(mapDoctorRow),
      appointments: db.prepare("SELECT * FROM appointments").all().map(mapAppointmentRow)
    }
  });
}

export function healthCheck(req, res) {
  try {
    const db = getDb();
    db.prepare("SELECT 1").get();
    return res.json({
      success: true,
      status: "ok",
      database: "connected"
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      status: "error",
      database: "disconnected",
      message: err.message
    });
  }
}
