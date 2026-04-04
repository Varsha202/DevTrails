import mongoose from "mongoose";

const claimSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    policyId: { type: mongoose.Schema.Types.ObjectId, ref: "Policy" },
    triggerType: {
      type: String,
      enum: ["rain", "aqi", "curfew", "manual_demo"],
      required: true,
    },
    hoursLost: { type: Number, required: true, min: 0 },
    payout: { type: Number, required: true, min: 0 },
    hourlyRateUsed: { type: Number, default: 50 },
    automated: { type: Boolean, default: true },
    fraudScore: { type: Number, min: 0, max: 1, default: 0 },
    fraudDecision: { type: String, enum: ["approve", "review", "reject"], default: "approve" },
    status: { type: String, enum: ["paid", "pending_review", "rejected"], default: "paid" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model("Claim", claimSchema);
