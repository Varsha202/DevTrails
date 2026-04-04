/**
 * Fraud scoring 0..1 from mock signals (GPS static, no movement, no deliveries, shared device).
 * @param {object} userData
 * @param {boolean} userData.staticGpsPattern
 * @param {number} userData.movementScore 0..1 (mock)
 * @param {number} userData.deliveryCountLastWeek
 * @param {string} userData.deviceId
 * @param {Record<string, number>} [deviceUserCounts] deviceId -> distinct user count
 */
export function getFraudScore(userData, deviceUserCounts = {}) {
  let score = 0;
  const weights = { gps: 0.25, movement: 0.25, activity: 0.25, sharedDevice: 0.25 };

  if (userData.staticGpsPattern) score += weights.gps;
  const movement = userData.movementScore ?? 0.6;
  if (movement < 0.15) score += weights.movement;
  else if (movement < 0.35) score += weights.movement * 0.5;

  const deliveries = userData.deliveryCountLastWeek ?? 0;
  if (deliveries === 0) score += weights.activity;
  else if (deliveries < 3) score += weights.activity * 0.5;

  const shared = deviceUserCounts[userData.deviceId] || 1;
  if (shared >= 3) score += weights.sharedDevice;
  else if (shared === 2) score += weights.sharedDevice * 0.6;

  return Math.min(1, Math.max(0, Number(score.toFixed(3))));
}

export function fraudDecisionFromScore(score) {
  if (score < 0.3) return "approve";
  if (score < 0.7) return "review";
  return "reject";
}

/**
 * Detect same device / similar location patterns across users (mock ring detection).
 */
export async function analyzeFraudRings(User) {
  const users = await User.find().select("deviceId location email fraudRingFlag").lean();
  const byDevice = {};
  for (const u of users) {
    byDevice[u.deviceId] = (byDevice[u.deviceId] || 0) + 1;
  }
  const byLocation = {};
  for (const u of users) {
    const key = (u.location || "").split("-")[0] || "unknown";
    byLocation[key] = (byLocation[key] || 0) + 1;
  }

  const alerts = [];
  for (const [deviceId, count] of Object.entries(byDevice)) {
    if (count >= 2) {
      alerts.push({
        type: "Suspicious Network Detected",
        detail: `Same deviceId "${deviceId}" linked to ${count} accounts`,
        severity: count >= 3 ? "high" : "medium",
      });
    }
  }
  for (const [loc, count] of Object.entries(byLocation)) {
    if (count >= 4 && loc !== "unknown") {
      alerts.push({
        type: "Suspicious Network Detected",
        detail: `Same location pattern cluster "${loc}" (${count} users)`,
        severity: "medium",
      });
    }
  }
  return alerts;
}

export async function buildDeviceUserCounts(User) {
  const users = await User.find().select("deviceId").lean();
  const counts = {};
  for (const u of users) {
    counts[u.deviceId] = (counts[u.deviceId] || 0) + 1;
  }
  return counts;
}
