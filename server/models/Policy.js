import mongoose from "mongoose";

const policySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    planName: { type: String, default: "Weekly Income Shield" },
    riskLevel: { type: String, enum: ["low", "medium", "high"], required: true },
    premium: { type: Number, required: true },
    weeklyStart: { type: Date, required: true },
    weeklyEnd: { type: Date, required: true },
    status: { type: String, enum: ["active", "expired", "cancelled"], default: "active" },
    earningsProtectedCap: { type: Number, default: 500 },
  },
  { timestamps: true }
);

export default mongoose.model("Policy", policySchema);
