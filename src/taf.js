/**
 * taf-calculadora — zero-dependency helpers for TAF (Teste de Aptidão Física)
 * preparation: running pace, swimming pace and rep progression plans.
 *
 * IMPORTANT: every reference table in this file is a generic EXAMPLE only.
 * Official minimums, scoring and test formats vary by exam — always check
 * the official edital (exam notice) for your specific concurso.
 */

function assertPositive(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number, got: ${value}`);
  }
}

function assertNonNegative(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number, got: ${value}`);
  }
}

/* ------------------------------------------------------------------ */
/* Time parsing / formatting                                          */
/* ------------------------------------------------------------------ */

/**
 * Parse "mm:ss", "hh:mm:ss" or a plain number of seconds into seconds.
 * @param {string|number} input
 * @returns {number} seconds
 */
export function parseTime(input) {
  if (typeof input === "number") {
    assertNonNegative("time", input);
    return input;
  }
  if (typeof input !== "string" || input.trim() === "") {
    throw new TypeError(`time must be "mm:ss", "hh:mm:ss" or seconds, got: ${input}`);
  }
  const parts = input.trim().split(":").map((p) => p.trim());
  if (parts.length > 3 || parts.some((p) => p === "" || Number.isNaN(Number(p)))) {
    throw new TypeError(`invalid time format: "${input}" (use mm:ss or hh:mm:ss)`);
  }
  const nums = parts.map(Number);
  if (nums.some((n) => n < 0)) throw new RangeError(`time cannot be negative: "${input}"`);
  // minutes/seconds components (all but the first) must be < 60
  if (nums.slice(1).some((n) => n >= 60)) {
    throw new RangeError(`minutes/seconds must be < 60 in: "${input}"`);
  }
  return nums.reduce((acc, n) => acc * 60 + n, 0);
}

/** Format seconds as "mm:ss" (or "h:mm:ss" when >= 1h). Rounds to nearest second. */
export function formatTime(totalSeconds) {
  assertNonNegative("totalSeconds", totalSeconds);
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const ss = String(sec).padStart(2, "0");
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${ss}`;
  return `${m}:${ss}`;
}

/** Format a pace in seconds-per-unit as "m:ss" (e.g. 270 -> "4:30"). */
export function formatPace(paceSeconds) {
  return formatTime(paceSeconds);
}

/* ------------------------------------------------------------------ */
/* Running                                                            */
/* ------------------------------------------------------------------ */

/**
 * Running pace from a known time + distance.
 * @returns {{paceSecPerKm:number, paceFormatted:string, speedKmh:number, speedMs:number}}
 */
export function runningPace({ timeSeconds, distanceMeters }) {
  assertPositive("timeSeconds", timeSeconds);
  assertPositive("distanceMeters", distanceMeters);
  const paceSecPerKm = timeSeconds / (distanceMeters / 1000);
  return {
    paceSecPerKm,
    paceFormatted: formatPace(paceSecPerKm),
    speedKmh: distanceMeters / timeSeconds * 3.6,
    speedMs: distanceMeters / timeSeconds,
  };
}

/** Time (seconds) needed to cover a distance at a given pace (sec/km). */
export function runningTimeForDistance({ paceSecPerKm, distanceMeters }) {
  assertPositive("paceSecPerKm", paceSecPerKm);
  assertPositive("distanceMeters", distanceMeters);
  return paceSecPerKm * (distanceMeters / 1000);
}

/** Distance (meters) covered in a given time at a given pace (sec/km). */
export function runningDistanceForTime({ paceSecPerKm, timeSeconds }) {
  assertPositive("paceSecPerKm", paceSecPerKm);
  assertPositive("timeSeconds", timeSeconds);
  return (timeSeconds / paceSecPerKm) * 1000;
}

/**
 * Pace required to hit a target time over a target distance, plus the
 * split time for every `splitMeters` (default 1000 m / 1 km).
 * @returns {{paceSecPerKm:number, paceFormatted:string, speedKmh:number,
 *            splits:Array<{atMeters:number, cumulativeSeconds:number, cumulativeFormatted:string}>}}
 */
export function targetPace({ targetTimeSeconds, distanceMeters, splitMeters = 1000 }) {
  assertPositive("targetTimeSeconds", targetTimeSeconds);
  assertPositive("distanceMeters", distanceMeters);
  assertPositive("splitMeters", splitMeters);
  const { paceSecPerKm, paceFormatted, speedKmh } = runningPace({
    timeSeconds: targetTimeSeconds,
    distanceMeters,
  });
  const splits = [];
  for (let at = splitMeters; at < distanceMeters; at += splitMeters) {
    const cumulativeSeconds = runningTimeForDistance({ paceSecPerKm, distanceMeters: at });
    splits.push({ atMeters: at, cumulativeSeconds, cumulativeFormatted: formatTime(cumulativeSeconds) });
  }
  splits.push({
    atMeters: distanceMeters,
    cumulativeSeconds: targetTimeSeconds,
    cumulativeFormatted: formatTime(targetTimeSeconds),
  });
  return { paceSecPerKm, paceFormatted, speedKmh, splits };
}

/* ------------------------------------------------------------------ */
/* Swimming                                                           */
/* ------------------------------------------------------------------ */

/**
 * Swimming pace per 100 m from a known time + distance.
 * @returns {{paceSecPer100m:number, paceFormatted:string, speedMs:number}}
 */
export function swimPace({ timeSeconds, distanceMeters }) {
  assertPositive("timeSeconds", timeSeconds);
  assertPositive("distanceMeters", distanceMeters);
  const paceSecPer100m = timeSeconds / (distanceMeters / 100);
  return {
    paceSecPer100m,
    paceFormatted: formatPace(paceSecPer100m),
    speedMs: distanceMeters / timeSeconds,
  };
}

/** Time (seconds) to swim a distance at a given pace (sec/100 m). */
export function swimTimeForDistance({ paceSecPer100m, distanceMeters }) {
  assertPositive("paceSecPer100m", paceSecPer100m);
  assertPositive("distanceMeters", distanceMeters);
  return paceSecPer100m * (distanceMeters / 100);
}

/* ------------------------------------------------------------------ */
/* Rep-based tests: pull-ups (barra fixa), push-ups (flexão), sit-ups */
/* ------------------------------------------------------------------ */

/**
 * Weekly progression plan from `currentReps` to `targetReps` over `weeks`.
 * Linear interpolation, rounded, monotonic non-decreasing, final week is
 * exactly the target. If current >= target, every week holds the target
 * (maintenance) and `alreadyAtTarget` is true.
 *
 * This is a planning aid, not a training prescription: progress at a rate
 * your body tolerates, rest, and stop if you feel pain.
 *
 * @returns {{alreadyAtTarget:boolean, weeklyIncrease:number,
 *            plan:Array<{week:number, targetReps:number}>}}
 */
export function progressionPlan({ currentReps, targetReps, weeks }) {
  assertNonNegative("currentReps", currentReps);
  assertPositive("targetReps", targetReps);
  if (!Number.isInteger(weeks) || weeks <= 0) {
    throw new RangeError(`weeks must be a positive integer, got: ${weeks}`);
  }
  const alreadyAtTarget = currentReps >= targetReps;
  const plan = [];
  let previous = Math.min(currentReps, targetReps);
  for (let week = 1; week <= weeks; week++) {
    let reps;
    if (alreadyAtTarget) {
      reps = targetReps;
    } else if (week === weeks) {
      reps = targetReps;
    } else {
      reps = Math.round(currentReps + ((targetReps - currentReps) * week) / weeks);
      reps = Math.max(reps, previous); // never go backwards
      reps = Math.min(reps, targetReps);
    }
    plan.push({ week, targetReps: reps });
    previous = reps;
  }
  return {
    alreadyAtTarget,
    weeklyIncrease: alreadyAtTarget ? 0 : (targetReps - currentReps) / weeks,
    plan,
  };
}

/**
 * Split a rep total into `sets` sets as evenly as possible
 * (earlier sets get the remainder, e.g. 25 in 3 sets -> [9, 8, 8]).
 * @returns {number[]}
 */
export function setsBreakdown({ totalReps, sets }) {
  assertPositive("totalReps", totalReps);
  if (!Number.isInteger(sets) || sets <= 0) {
    throw new RangeError(`sets must be a positive integer, got: ${sets}`);
  }
  const base = Math.floor(totalReps / sets);
  const remainder = Math.round(totalReps - base * sets);
  return Array.from({ length: sets }, (_, i) => base + (i < remainder ? 1 : 0));
}

/* ------------------------------------------------------------------ */
/* Generic EXAMPLE reference tables — NOT official minimums           */
/* ------------------------------------------------------------------ */

/**
 * ⚠️ EXAMPLE ONLY / APENAS EXEMPLO.
 * These numbers are invented, generic illustrations of how TAF tables are
 * usually structured. They are NOT taken from any real edital and must not
 * be used as official minimums. Always verify your exam's official edital.
 */
export const EXAMPLE_REFERENCE_TABLES = Object.freeze({
  disclaimer:
    "EXAMPLE ONLY — generic illustrative values, not from any official edital. " +
    "APENAS EXEMPLO — valores genéricos ilustrativos, não são de nenhum edital oficial. " +
    "Verifique sempre o edital oficial do seu concurso.",
  running12min: Object.freeze([
    { label: "Exemplo A", distanceMeters: 2400 },
    { label: "Exemplo B", distanceMeters: 2600 },
    { label: "Exemplo C", distanceMeters: 2800 },
    { label: "Exemplo D", distanceMeters: 3000 },
  ]),
  pullUps: Object.freeze([
    { label: "Exemplo A", reps: 3 },
    { label: "Exemplo B", reps: 5 },
    { label: "Exemplo C", reps: 8 },
    { label: "Exemplo D", reps: 10 },
  ]),
  pushUps1min: Object.freeze([
    { label: "Exemplo A", reps: 20 },
    { label: "Exemplo B", reps: 25 },
    { label: "Exemplo C", reps: 30 },
    { label: "Exemplo D", reps: 35 },
  ]),
  sitUps1min: Object.freeze([
    { label: "Exemplo A", reps: 25 },
    { label: "Exemplo B", reps: 30 },
    { label: "Exemplo C", reps: 35 },
    { label: "Exemplo D", reps: 40 },
  ]),
  swim50m: Object.freeze([
    { label: "Exemplo A", timeSeconds: 60 },
    { label: "Exemplo B", timeSeconds: 50 },
    { label: "Exemplo C", timeSeconds: 45 },
    { label: "Exemplo D", timeSeconds: 40 },
  ]),
});

/**
 * Compare a value against a list of thresholds (higher-is-better by default,
 * e.g. reps/distance; set higherIsBetter:false for times).
 * Returns the highest threshold met, or null if none.
 */
export function evaluateAgainstThresholds({ value, thresholds, higherIsBetter = true }) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`value must be a finite number, got: ${value}`);
  }
  if (!Array.isArray(thresholds) || thresholds.length === 0) {
    throw new TypeError("thresholds must be a non-empty array of {label, value}");
  }
  const sorted = [...thresholds].sort((a, b) =>
    higherIsBetter ? b.value - a.value : a.value - b.value,
  );
  for (const t of sorted) {
    if (higherIsBetter ? value >= t.value : value <= t.value) return t;
  }
  return null;
}
