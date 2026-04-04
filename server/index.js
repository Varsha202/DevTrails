import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server";
import User from "./models/User.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import policyRoutes from "./routes/policyRoutes.js";
import claimRoutes from "./routes/claimRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/payshield";

/** If local MongoDB is down, spin up an in-memory server so `npm run dev` works without Docker. */
async function connectDatabase() {
  if (process.env.USE_MEMORY_DB === "true") {
    const mem = await MongoMemoryServer.create();
    const uri = mem.getUri();
    await mongoose.connect(uri);
    console.log("Using in-memory MongoDB (USE_MEMORY_DB=true)");
    return;
  }
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected:", MONGODB_URI.replace(/\/\/.*@/, "//***@"));
  } catch (e) {
    console.warn("MongoDB unavailable:", e.message);
    console.warn("Starting embedded in-memory MongoDB for local demo…");
    const mem = await MongoMemoryServer.create();
    await mongoose.connect(mem.getUri());
    console.log("In-memory MongoDB ready");
  }
}

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/api/health", (_, res) => res.json({ ok: true, service: "PayShield AI API" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/admin", adminRoutes);

/** Seed demo admin (income-loss insurance platform demo) */
async function seedAdmin() {
  const email = "admin@payshield.ai";
  const exists = await User.findOne({ email });
  if (exists) return;
  const hash = await bcrypt.hash("admin123", 10);
  await User.create({
    name: "PayShield Admin",
    email,
    password: hash,
    role: "admin",
    location: "Safe-City-Central",
  });
  console.log("Seeded admin:", email, "/ admin123");
}

async function start() {
  try {
    await connectDatabase();
    await seedAdmin();
    app.listen(PORT, () => {
      console.log(`PayShield API http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start:", err.message);
    console.error("Start MongoDB (e.g. docker compose up -d) or set MONGODB_URI");
    process.exit(1);
  }
}

start();
