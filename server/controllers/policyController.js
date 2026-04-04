import Policy from "../models/Policy.js";
import User from "../models/User.js";
import { getRiskLevel, premiumForRisk } from "../services/riskService.js";

function weekBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return { weeklyStart: start, weeklyEnd: end };
}

export async function listMyPolicies(req, res) {
  try {
    const policies = await Policy.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ policies });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

export async function getActivePolicy(req, res) {
  try {
    const now = new Date();
    const policy = await Policy.findOne({
      userId: req.userId,
      status: "active",
      weeklyEnd: { $gt: now },
    }).sort({ weeklyStart: -1 });
    res.json({ policy });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

/** Preview premium from current profile (no persist) */
export async function previewPremium(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    const location = req.body.location ?? user.location;
    const deliveryCount = req.body.deliveryCount ?? user.deliveryCountLastWeek;
    const riskLevel = getRiskLevel(location, { deliveryCount });
    const premium = premiumForRisk(riskLevel);
    res.json({ riskLevel, premium, location, deliveryCount });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

/** Subscribe / renew weekly plan */
export async function createWeeklyPolicy(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (req.body.location) user.location = req.body.location;
    if (req.body.deliveryCountLastWeek != null) {
      user.deliveryCountLastWeek = Number(req.body.deliveryCountLastWeek);
    }
    await user.save();

    const riskLevel = getRiskLevel(user.location, {
      deliveryCount: user.deliveryCountLastWeek,
    });
    const premium = premiumForRisk(riskLevel);
    const { weeklyStart, weeklyEnd } = weekBounds();

    await Policy.updateMany(
      { userId: user._id, status: "active" },
      { $set: { status: "cancelled" } }
    );

    const policy = await Policy.create({
      userId: user._id,
      planName: "Weekly Income Shield",
      riskLevel,
      premium,
      weeklyStart,
      weeklyEnd,
      status: "active",
      earningsProtectedCap: riskLevel === "high" ? 800 : riskLevel === "medium" ? 600 : 400,
    });

    res.status(201).json({ policy });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
