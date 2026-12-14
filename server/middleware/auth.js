import jwt from "jsonwebtoken";
import { getDb } from "../config/db.js";

const JWT_SECRET = process.env.JWT_SECRET || "medicare_hms_jwt_secret_2026_evaluation";
const JWT_EXPIRES_IN = "24h";

/**
 * Formats a user database row into the safe public shape returned to the frontend.
 * @param {object|null} row
 * @returns {object|null}
 */
export function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    fullName: row.full_name || row.name,
    role: row.role,
    email: row.email || "",
    phone: row.phone || "",
    department: row.department || "",
    staffId: row.staff_id || undefined,
    doctorId: row.doctor_id || undefined,
    patientId: row.patient_id || undefined
  };
}

/**
 * Generates a signed JWT for an authenticated user.
 * @param {object} user
 * @returns {string}
 */
export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      username: user.username,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Express middleware enforcing a valid Bearer JWT and verifying the user exists in SQLite.
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please log in."
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Missing authentication token."
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();
    const userRow = db.prepare("SELECT * FROM users WHERE id = ?").get(decoded.sub);

    if (!userRow) {
      return res.status(401).json({
        success: false,
        message: "Session is no longer valid. Please log in again."
      });
    }

    req.user = sanitizeUser(userRow);
    return next();
  } catch (err) {
    const isExpired = err?.name === "TokenExpiredError";
    return res.status(401).json({
      success: false,
      message: isExpired
        ? "Session expired. Please log in again."
        : "Invalid authentication token."
    });
  }
}

/**
 * Role authorization middleware factory.
 * @param {...string} allowedRoles
 */
export function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Requires role: ${allowedRoles.join(" or ")}.`
      });
    }
    return next();
  };
}
