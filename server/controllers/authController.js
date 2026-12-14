import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { getDb } from "../config/db.js";
import { sanitizeUser, signToken } from "../middleware/auth.js";

const VALID_ROLES = ["Receptionist", "Doctor", "Patient"];

/**
 * POST /api/auth/login
 * Authenticates a user against SQLite users table with bcrypt password verification and role validation.
 */
export async function login(req, res) {
  try {
    const usernameInput = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const role = typeof req.body?.role === "string" ? req.body.role.trim() : "";

    if (!usernameInput || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required."
      });
    }

    if (role && !VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role specified. Must be Receptionist, Doctor, or Patient."
      });
    }

    const db = getDb();
    const userRow = db
      .prepare("SELECT * FROM users WHERE LOWER(username) = LOWER(?) OR phone = ? LIMIT 1")
      .get(usernameInput, usernameInput);

    if (!userRow) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password."
      });
    }

    const isPasswordValid = await bcrypt.compare(password, userRow.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password."
      });
    }

    if (role && userRow.role !== role) {
      return res.status(401).json({
        success: false,
        message: `Role mismatch: account "${userRow.username}" is registered as ${userRow.role}, not ${role}.`
      });
    }

    const user = sanitizeUser(userRow);
    const token = signToken(user);

    return res.status(200).json({
      success: true,
      token,
      user
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error during authentication."
    });
  }
}

/**
 * POST /api/auth/register
 * Registers a new user account in SQLite with bcrypt password hashing.
 */
export async function register(req, res) {
  try {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const role = typeof req.body?.role === "string" && req.body.role.trim() ? req.body.role.trim() : "Patient";
    const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
    const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
    const department = typeof req.body?.department === "string" ? req.body.department.trim() : "";
    const age = req.body?.age ? String(req.body.age).trim() : "30";
    const gender = typeof req.body?.gender === "string" && req.body.gender.trim() ? req.body.gender.trim() : "Other";
    const address = typeof req.body?.address === "string" && req.body.address.trim()
      ? req.body.address.trim()
      : "MediCare Registered Address";

    if (!username || username.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Username is required and must be at least 3 characters."
      });
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
      return res.status(400).json({
        success: false,
        message: "Username can only contain letters, numbers, dots, underscores, and hyphens."
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password is required and must be at least 6 characters."
      });
    }

    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Full name is required and must be at least 2 characters."
      });
    }

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Must be Receptionist, Doctor, or Patient."
      });
    }

    const db = getDb();
    const existing = db.prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)").get(username);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Username "${username}" is already registered.`
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const shortUid = crypto.randomUUID().slice(0, 6).toUpperCase();
    const userId = `USR-${role.slice(0, 3).toUpperCase()}-${shortUid}`;
    const nowIso = new Date().toISOString();
    const today = nowIso.split("T")[0];

    let staffId = null;
    let doctorId = null;
    let patientId = null;

    if (role === "Receptionist") {
      staffId = `REC-${shortUid}`;
    } else if (role === "Doctor") {
      doctorId = `DOC-${shortUid}`;
      const docDept = department || "General Medicine";
      db.prepare(`
        INSERT INTO doctors (id, name, full_name, department, experience, schedule, room, contact, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        doctorId,
        name,
        `${name} (${docDept})`,
        docDept,
        "5 years",
        "Mon - Fri (09:00 AM - 02:00 PM)",
        "OPD Block A",
        email || `${username}@medicare.local`,
        "Available"
      );
    } else if (role === "Patient") {
      patientId = `PAT-${shortUid}`;
      db.prepare(`
        INSERT INTO patients (id, name, age, gender, phone, email, address, medical_history, registered_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        patientId,
        name,
        age,
        gender,
        phone || "9000000000",
        email,
        address,
        "Self-registered via MediCare Portal",
        today
      );
    }

    db.prepare(`
      INSERT INTO users (
        id, username, password_hash, name, full_name, role,
        email, phone, department, staff_id, doctor_id, patient_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      username,
      passwordHash,
      name,
      name,
      role,
      email,
      phone,
      role === "Doctor" ? department || "General Medicine" : department,
      staffId,
      doctorId,
      patientId,
      nowIso
    );

    const createdRow = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    const user = sanitizeUser(createdRow);
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message: "Account registered successfully.",
      token,
      user
    });
  } catch (err) {
    console.error("Registration error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error during registration."
    });
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's verified profile from SQLite.
 */
export function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user
  });
}
