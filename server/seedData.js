import bcrypt from "bcryptjs";

export const SEED_PATIENTS = [
  {
    id: "PAT-001",
    name: "Aarav Sharma",
    age: "34",
    gender: "Male",
    phone: "9876543210",
    email: "aarav.sharma@example.com",
    address: "B-12, Green Park Avenue, New Delhi",
    medicalHistory: "Mild hypertension, seasonal pollen allergies",
    registeredAt: "2026-10-20"
  },
  {
    id: "PAT-002",
    name: "Priya Patel",
    age: "28",
    gender: "Female",
    phone: "9123456789",
    email: "priya.patel@example.com",
    address: "45 Lotus Enclave, Sector 14, Gurugram",
    medicalHistory: "Migraine history, penicillin allergy",
    registeredAt: "2026-10-22"
  }
];

export const SEED_DOCTORS = [
  {
    id: "DOC-001",
    name: "Dr. Mehta",
    fullName: "Dr. Rajesh Mehta, MD (Cardiology)",
    department: "Cardiology",
    experience: "14 years",
    schedule: "Mon - Fri (09:00 AM - 02:00 PM)",
    room: "Room 101, Cardio Block",
    contact: "dr.mehta@medicare.local",
    status: "Available"
  },
  {
    id: "DOC-002",
    name: "Dr. Singh",
    fullName: "Dr. Harpreet Singh, MS (Neurology)",
    department: "Neurology",
    experience: "11 years",
    schedule: "Mon - Thu (10:00 AM - 03:30 PM)",
    room: "Room 204, Neuro Wing",
    contact: "dr.singh@medicare.local",
    status: "Available"
  }
];

export const SEED_APPOINTMENTS = [
  {
    id: "APT-1001",
    patient: "Aarav Sharma",
    doctor: "Dr. Mehta",
    date: "2026-10-26",
    time: "10:00",
    reason: "Routine cardiac screening & blood pressure review",
    status: "Confirmed",
    createdAt: "2026-10-24"
  },
  {
    id: "APT-1002",
    patient: "Priya Patel",
    doctor: "Dr. Singh",
    date: "2026-10-26",
    time: "11:30",
    reason: "Recurring migraine assessment",
    status: "Pending",
    createdAt: "2026-10-24"
  }
];

export const SEED_USERS = [
  {
    id: "USR-REC-01",
    username: "receptionist",
    plainPassword: "admin123",
    name: "Hospital Receptionist",
    fullName: "Hospital Receptionist Desk",
    role: "Receptionist",
    email: "receptionist@medicare.local",
    phone: "9000000001",
    department: "Front Desk",
    staffId: "REC-2026",
    doctorId: null,
    patientId: null
  },
  {
    id: "USR-DOC-01",
    username: "dr.mehta",
    plainPassword: "doctor123",
    name: "Dr. Mehta",
    fullName: "Dr. Rajesh Mehta, MD (Cardiology)",
    role: "Doctor",
    email: "dr.mehta@medicare.local",
    phone: "9000000002",
    department: "Cardiology",
    staffId: null,
    doctorId: "DOC-001",
    patientId: null
  },
  {
    id: "USR-DOC-02",
    username: "dr.singh",
    plainPassword: "doctor123",
    name: "Dr. Singh",
    fullName: "Dr. Harpreet Singh, MS (Neurology)",
    role: "Doctor",
    email: "dr.singh@medicare.local",
    phone: "9000000003",
    department: "Neurology",
    staffId: null,
    doctorId: "DOC-002",
    patientId: null
  },
  {
    id: "USR-PAT-01",
    username: "aarav",
    plainPassword: "patient123",
    name: "Aarav Sharma",
    fullName: "Aarav Sharma",
    role: "Patient",
    email: "aarav.sharma@example.com",
    phone: "9876543210",
    department: null,
    staffId: null,
    doctorId: null,
    patientId: "PAT-001"
  },
  {
    id: "USR-PAT-02",
    username: "priya",
    plainPassword: "patient123",
    name: "Priya Patel",
    fullName: "Priya Patel",
    role: "Patient",
    email: "priya.patel@example.com",
    phone: "9123456789",
    department: null,
    staffId: null,
    doctorId: null,
    patientId: "PAT-002"
  }
];

function upsertSeedUsers(db) {
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO users (
      id, username, password_hash, name, full_name, role,
      email, phone, department, staff_id, doctor_id, patient_id, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      password_hash = excluded.password_hash,
      name = excluded.name,
      full_name = excluded.full_name,
      role = excluded.role,
      email = excluded.email,
      phone = excluded.phone,
      department = excluded.department,
      staff_id = excluded.staff_id,
      doctor_id = excluded.doctor_id,
      patient_id = excluded.patient_id
  `);

  for (const user of SEED_USERS) {
    const hash = bcrypt.hashSync(user.plainPassword, 10);
    stmt.run(
      user.id,
      user.username,
      hash,
      user.name,
      user.fullName,
      user.role,
      user.email,
      user.phone,
      user.department,
      user.staffId,
      user.doctorId,
      user.patientId,
      now
    );
  }
}

function insertSeedHospitalData(db) {
  const insertPatient = db.prepare(`
    INSERT OR IGNORE INTO patients (id, name, age, gender, phone, email, address, medical_history, registered_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of SEED_PATIENTS) {
    insertPatient.run(p.id, p.name, p.age, p.gender, p.phone, p.email, p.address, p.medicalHistory, p.registeredAt);
  }

  const insertDoctor = db.prepare(`
    INSERT OR IGNORE INTO doctors (id, name, full_name, department, experience, schedule, room, contact, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const d of SEED_DOCTORS) {
    insertDoctor.run(d.id, d.name, d.fullName, d.department, d.experience, d.schedule, d.room, d.contact, d.status);
  }

  const insertAppointment = db.prepare(`
    INSERT OR IGNORE INTO appointments (id, patient, doctor, date, time, reason, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of SEED_APPOINTMENTS) {
    insertAppointment.run(a.id, a.patient, a.doctor, a.date, a.time, a.reason, a.status, a.createdAt);
  }
}

/**
 * Ensures default seed accounts and baseline records exist when the database is empty.
 * @param {import("node:sqlite").DatabaseSync} db
 */
export function seedIfEmpty(db) {
  const userCount = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
  if (userCount === 0) {
    upsertSeedUsers(db);
  } else {
    // Ensure core demo users referenced on the LoginPage always exist
    const existing = db.prepare("SELECT username FROM users").all().map((r) => r.username.toLowerCase());
    const required = ["receptionist", "dr.mehta", "aarav"];
    if (required.some((u) => !existing.includes(u))) {
      upsertSeedUsers(db);
    }
  }

  const patientCount = db.prepare("SELECT COUNT(*) AS count FROM patients").get().count;
  const doctorCount = db.prepare("SELECT COUNT(*) AS count FROM doctors").get().count;
  const appointmentCount = db.prepare("SELECT COUNT(*) AS count FROM appointments").get().count;
  if (patientCount === 0 && doctorCount === 0 && appointmentCount === 0) {
    insertSeedHospitalData(db);
  }
}

/**
 * Resets hospital records back to baseline evaluation demo data and ensures seed users exist.
 * @param {import("node:sqlite").DatabaseSync} db
 */
export function resetAndSeed(db, { resetUsers = false } = {}) {
  db.exec("DELETE FROM appointments;");
  db.exec("DELETE FROM patients;");
  db.exec("DELETE FROM doctors;");
  if (resetUsers) {
    db.exec("DELETE FROM users;");
  }
  upsertSeedUsers(db);
  insertSeedHospitalData(db);
}
