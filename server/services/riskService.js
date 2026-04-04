/**
 * Simulated AI risk assessment for parametric weekly premium pricing.
 * @param {string} location - User area label
 * @param {{ deliveryCount?: number }} history - Mock activity context
 * @returns {"low"|"medium"|"high"}
 */
export function getRiskLevel(location, history = {}) {
  const loc = (location || "").toLowerCase();
  const deliveries = history.deliveryCount ?? 10;

  // Flood-prone / high-disruption mock zones → high
  if (
    loc.includes("flood") ||
    loc.includes("coastal-storm") ||
    loc.includes("cyclone")
  ) {
    return "high";
  }

  if (loc.includes("pollution") || loc.includes("industrial") || loc.includes("smog")) {
    return deliveries < 5 ? "high" : "medium";
  }

  if (loc.includes("curfew") || loc.includes("unrest") || loc.includes("border")) {
    return "high";
  }

  // Explicit safe areas
  if (loc.includes("safe") || loc.includes("low-risk")) {
    return "low";
  }

  // Default heuristics
  if (deliveries < 3) return "medium";
  return "low";
}

/** Premium rules from product spec */
export function premiumForRisk(riskLevel) {
  if (riskLevel === "low") return 10;
  if (riskLevel === "medium") return 20;
  if (riskLevel === "high") return 30;
  return 20;
}
