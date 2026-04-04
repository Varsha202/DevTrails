import User from "../models/User.js";
import { getRiskLevel } from "../services/riskService.js";
import { mockWeatherSnapshot, shouldTriggerClaim } from "../services/parametricService.js";

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "Not found" });
    const riskLevel = getRiskLevel(user.location, { deliveryCount: user.deliveryCountLastWeek });
    const snapshot = mockWeatherSnapshot(user.location);
    const activeTriggers = shouldTriggerClaim(snapshot);
    const alerts = activeTriggers.map((t) => ({
      type: t,
      message:
        t === "rain"
          ? `Heavy rainfall (${snapshot.rainfallMm}mm) may reduce trip volume.`
          : t === "aqi"
            ? `AQI ${snapshot.aqi} — health advisory may limit outdoor work.`
            : `Curfew or movement restriction reported in your zone.`,
      severity: t === "curfew" ? "high" : "medium",
    }));
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        hourlyRate: user.hourlyRate,
        deviceId: user.deviceId,
        deliveryCountLastWeek: user.deliveryCountLastWeek,
        staticGpsPattern: user.staticGpsPattern,
        fraudRingFlag: user.fraudRingFlag,
        fraudRingReason: user.fraudRingReason,
      },
      riskLevel,
      disruptionSnapshot: snapshot,
      disruptionAlerts: alerts,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

export async function updateMe(req, res) {
  try {
    const allowed = [
      "name",
      "location",
      "hourlyRate",
      "deliveryCountLastWeek",
      "deviceId",
      "staticGpsPattern",
    ];
    const updates = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    }
    const user = await User.findByIdAndUpdate(req.userId, { $set: updates }, { new: true });
    if (!user) return res.status(404).json({ error: "Not found" });
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
        hourlyRate: user.hourlyRate,
        deviceId: user.deviceId,
        deliveryCountLastWeek: user.deliveryCountLastWeek,
        staticGpsPattern: user.staticGpsPattern,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
