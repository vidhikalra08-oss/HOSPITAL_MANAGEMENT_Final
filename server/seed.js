import "dotenv/config";
import { getDb } from "./config/db.js";
import { resetAndSeed, seedIfEmpty } from "./seedData.js";

const isReset = process.argv.includes("--reset");
const db = getDb();

if (isReset) {
  resetAndSeed(db, { resetUsers: true });
  console.log("Database reset and seeded with fresh test accounts and demo records.");
} else {
  seedIfEmpty(db);
  console.log("Verified and seeded database test accounts.");
}

const users = db
  .prepare("SELECT id, username, name, role, email, doctor_id, patient_id, staff_id FROM users ORDER BY role, username")
  .all();
console.table(users);
