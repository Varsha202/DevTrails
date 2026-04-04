import User from "../models/User.js";
import Claim from "../models/Claim.js";
import Policy from "../models/Policy.js";
import { analyzeFraudRings } from "../services/fraudService.js";

export async function getStats(req, res) {
  try {
    const [totalUsers, totalClaims, policiesActive, claims] = await Promise.all([
      User.countDocuments(),
      Claim.countDocuments(),
      Policy.countDocuments({ status: "active", weeklyEnd: { $gt: new Date() } }),
      Claim.find({
        status: "paid",
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }).select("payout"),
    ]);

    const weeklyPayouts = claims.reduce((s, c) => s + (c.payout || 0), 0);
    const fraudAlerts = await analyzeFraudRings(User);
    const pendingReview = await Claim.countDocuments({ status: "pending_review" });
    const rejected = await Claim.countDocuments({ status: "rejected" });

    res.json({
      totalUsers,
      totalClaims,
      activeWeeklyPolicies: policiesActive,
      weeklyPayoutsTotal: Math.round(weeklyPayouts * 100) / 100,
      fraudAlerts,
      claimsPendingReview: pendingReview,
      claimsRejected: rejected,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

export async function listUsers(req, res) {
  try {
    const users = await User.find()
      .select("name email location deviceId fraudRingFlag fraudRingReason role createdAt")
      .sort({ createdAt: -1 })
      .limit(200);
    res.json({ users });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
