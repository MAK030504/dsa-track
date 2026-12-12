import type { Difficulty } from "@/lib/types";

export const POINTS: Record<Exclude<Difficulty, "unknown">, number> = {
  easy: 1,
  medium: 3,
  hard: 5,
};

export function pointsForDifficulty(difficulty: Difficulty): number {
  if (difficulty === "unknown") return 0;
  return POINTS[difficulty];
}