import Claim from "../models/Claim.js";
import Policy from "../models/Policy.js";
import User from "../models/User.js";
import {
  getFraudScore,
  fraudDecisionFromScore,
  buildDeviceUserCounts,
} from "../services/fraudService.js";
import {
  mockWeatherSnapshot,
  shouldTriggerClaim,
  hoursLostForTrigger,
} from "../services/parametricService.js";

function payoutAmount(hourlyRate, hoursLost) {
  return Math.round(hourlyRate * hoursLost * 100) / 100;
}

export async function listMyClaims(req, res) {
  try {
    const claims = await Claim.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ claims });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

/**
 * Run parametric check for current user: auto-create claims when thresholds hit.
 */
export async function runTriggersForUser(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const now = new Date();
    const policy = await Policy.findOne({
      userId: user._id,
      status: "active",
      weeklyEnd: { $gt: now },
    });
    if (!policy) {
      return res.status(400).json({ error: "No active weekly policy. Subscribe first." });
    }

    const snapshot = mockWeatherSnapshot(user.location);
    const triggers = shouldTriggerClaim(snapshot);
    const deviceCounts = await buildDeviceUserCounts(User);

    const created = [];
    for (const t of triggers) {
      const exists = await Claim.findOne({
        userId: user._id,
        triggerType: t,
        createdAt: { $gte: new Date(Date.now() - 6 * 60 * 60 * 1000) },
      });
      if (exists) continue;

      const hoursLost = hoursLostForTrigger(t);
      const hourlyRate = user.hourlyRate || 50;
      const payout = payoutAmount(hourlyRate, hoursLost);

      const fraudScore = getFraudScore(
        {
          staticGpsPattern: user.staticGpsPattern,
          movementScore: user.staticGpsPattern ? 0.05 : 0.7,
          deliveryCountLastWeek: user.deliveryCountLastWeek,
          deviceId: user.deviceId,
        },
        deviceCounts
      );
      const fraudDecision = fraudDecisionFromScore(fraudScore);
      let status = "paid";
      if (fraudDecision === "review") status = "pending_review";
      if (fraudDecision === "reject") status = "rejected";

      const claim = await Claim.create({
        userId: user._id,
        policyId: policy._id,
        triggerType: t,
        hoursLost,
        payout: fraudDecision === "reject" ? 0 : payout,
        hourlyRateUsed: hourlyRate,
        automated: true,
        fraudScore,
        fraudDecision,
        status,
        metadata: { snapshot },
      });
      created.push(claim);
    }

    res.json({ snapshot, triggersEvaluated: triggers, claimsCreated: created });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

/** Demo endpoint: force one automated claim (optional) */
export async function demoClaim(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    const now = new Date();
    const policy = await Policy.findOne({
      userId: user._id,
      status: "active",
      weeklyEnd: { $gt: now },
    });
    if (!policy) {
      return res.status(400).json({ error: "No active weekly policy." });
    }
    const hoursLost = Number(req.body.hoursLost) || 4;
    const hourlyRate = user.hourlyRate || 50;
    const payout = payoutAmount(hourlyRate, hoursLost);
    const deviceCounts = await buildDeviceUserCounts(User);
    const fraudScore = getFraudScore(
      {
        staticGpsPattern: user.staticGpsPattern,
        movementScore: 0.5,
        deliveryCountLastWeek: user.deliveryCountLastWeek,
        deviceId: user.deviceId,
      },
      deviceCounts
    );
    const fraudDecision = fraudDecisionFromScore(fraudScore);
    let status = "paid";
    if (fraudDecision === "review") status = "pending_review";
    if (fraudDecision === "reject") status = "rejected";

    const claim = await Claim.create({
      userId: user._id,
      policyId: policy._id,
      triggerType: "manual_demo",
      hoursLost,
      payout: fraudDecision === "reject" ? 0 : payout,
      hourlyRateUsed: hourlyRate,
      automated: true,
      fraudScore,
      fraudDecision,
      status,
    });
    res.status(201).json({ claim });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
