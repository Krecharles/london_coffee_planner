import { JourneyResult } from "./types";

// Balanced weights: total travel time is the primary factor so both people
// get short trips, with a meaningful fairness penalty to avoid lopsided results.
const W_FAIR = 1.0;
const W_TOTAL = 1.0;

export interface ScoredCandidate {
  index: number;
  diff: number;
  total: number;
  score: number;
}

export function scoreCandidates(
  journeys: { a: JourneyResult | null; b: JourneyResult | null }[]
): ScoredCandidate[] {
  const scored: ScoredCandidate[] = [];

  for (let i = 0; i < journeys.length; i++) {
    const { a, b } = journeys[i];
    if (!a || !b) continue;

    const diff = Math.abs(a.duration - b.duration);
    const total = a.duration + b.duration;
    const score = diff * W_FAIR + total * W_TOTAL;

    scored.push({ index: i, diff, total, score });
  }

  scored.sort((x, y) => x.score - y.score);
  return scored;
}

export function fairnessLabel(diff: number): {
  label: string;
  color: string;
} {
  if (diff <= 5) return { label: "Very balanced", color: "emerald" };
  if (diff <= 10) return { label: "Balanced", color: "green" };
  if (diff <= 15) return { label: "Slightly uneven", color: "yellow" };
  if (diff <= 25) return { label: "Somewhat uneven", color: "orange" };
  return { label: "Unbalanced", color: "red" };
}
