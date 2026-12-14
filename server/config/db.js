import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, "..");

let dbInstance = null;

/**
 * Resolves the SQLite database path and initializes schema tables.
 * @returns {DatabaseSync} Active SQLite database connection.
 */
export function getDb() {
  if (dbInstance) {
    return dbInstance;
  }

  const configuredPath = process.env.DB_PATH || "./data/medicare.db";
  const resolvedPath = path.isAbsolute(configuredPath)
    ? configuredPath
    : path.resolve(serverRoot, configuredPath);

  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

  const db = new DatabaseSync(resolvedPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initSchema(db);
  dbInstance = db;
  return dbInstance;
}

/**
 * Creates core relational tables if they do not already exist.
 * @param {DatabaseSync} db
 */
function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      full_name TEXT,
      role TEXT NOT NULL CHECK (role IN ('Receptionist', 'Doctor', 'Patient')),
      email TEXT,
      phone TEXT,
      department TEXT,
      staff_id TEXT,
      doctor_id TEXT,
      patient_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age TEXT NOT NULL,
      gender TEXT NOT NULL DEFAULT 'Other',
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      address TEXT NOT NULL,
      medical_history TEXT DEFAULT 'None reported',
      registered_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      full_name TEXT NOT NULL,
      department TEXT NOT NULL,
      experience TEXT DEFAULT '10 years',
      schedule TEXT DEFAULT 'Mon - Fri (09:00 AM - 02:00 PM)',
      room TEXT DEFAULT 'OPD Room 101',
      contact TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Available'
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      patient TEXT NOT NULL,
      doctor TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      reason TEXT DEFAULT 'General Consultation',
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Completed')),
      created_at TEXT NOT NULL
    );
  `);
}

export default getDb;
