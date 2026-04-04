/**
 * Mock environmental API + parametric triggers for automated claims.
 */

const THRESHOLDS = {
  rainfallMm: 40,
  aqi: 300,
};

/** @returns {{ rainfallMm: number, aqi: number, curfew: boolean, locationTag: string }} */
export function mockWeatherSnapshot(seedLocation = "") {
  const loc = (seedLocation || "").toLowerCase();
  let rainfallMm = 5 + Math.random() * 30;
  let aqi = 80 + Math.floor(Math.random() * 120);
  let curfew = Math.random() < 0.05;

  if (loc.includes("flood") || loc.includes("monsoon")) {
    rainfallMm = 45 + Math.random() * 40;
  }
  if (loc.includes("pollution") || loc.includes("smog")) {
    aqi = 280 + Math.floor(Math.random() * 80);
  }
  if (loc.includes("curfew") || loc.includes("unrest")) {
    curfew = true;
  }

  // Occasional random spike for demo
  if (Math.random() < 0.08) rainfallMm = 50 + Math.random() * 30;
  if (Math.random() < 0.06) aqi = 310 + Math.floor(Math.random() * 90);
  if (Math.random() < 0.04) curfew = true;

  return {
    rainfallMm: Math.round(rainfallMm * 10) / 10,
    aqi: Math.round(aqi),
    curfew,
    locationTag: seedLocation || "default",
  };
}

export function shouldTriggerClaim(snapshot) {
  const triggers = [];
  if (snapshot.rainfallMm > THRESHOLDS.rainfallMm) triggers.push("rain");
  if (snapshot.aqi > THRESHOLDS.aqi) triggers.push("aqi");
  if (snapshot.curfew) triggers.push("curfew");
  return triggers;
}

/** Mock hours lost per trigger type */
export function hoursLostForTrigger(type) {
  const base = { rain: 3, aqi: 2, curfew: 6 };
  const jitter = () => 1 + Math.floor(Math.random() * 3);
  return (base[type] || 2) + jitter();
}

export { THRESHOLDS };
