import mongoose from "mongoose";

/**
 * Delivery partner profile + device/location signals for fraud analysis.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    /** Area label used by mock risk engine (e.g. "Mumbai-Flood-Zone") */
    location: { type: String, default: "Safe-City-Central" },
    deviceId: { type: String, default: () => `dev-${Math.random().toString(36).slice(2, 10)}` },
    hourlyRate: { type: Number, default: 50 },
    /** Mock delivery count for risk context */
    deliveryCountLastWeek: { type: Number, default: 12 },
    /** Last known GPS coords (mock) */
    lastLat: { type: Number, default: 19.076 },
    lastLng: { type: Number, default: 72.8777 },
    /** Simulated: true if GPS barely moves between sessions */
    staticGpsPattern: { type: Boolean, default: false },
    fraudRingFlag: { type: Boolean, default: false },
    fraudRingReason: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
