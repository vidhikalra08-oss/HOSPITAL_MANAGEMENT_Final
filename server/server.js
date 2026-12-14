import "dotenv/config";
import express from "express";
import cors from "cors";
import { getDb } from "./config/db.js";
import { seedIfEmpty } from "./seedData.js";
import authRoutes from "./routes/authRoutes.js";
import hospitalRoutes from "./routes/hospitalRoutes.js";

const PORT = Number(process.env.PORT) || 5000;
const app = express();

// Allow both Vite dev server origins and direct localhost requests
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));

// Initialize SQLite database and verify seed accounts before accepting requests
const db = getDb();
seedIfEmpty(db);

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api", hospitalRoutes);

// 404 handler for unknown API endpoints
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error("Unhandled server error:", err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal server error"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MediCare HMS Backend API listening on http://localhost:${PORT}`);
});
