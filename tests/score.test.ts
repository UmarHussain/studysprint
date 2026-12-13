import { expect, test } from "vitest";
import { scoreSession } from "../lib/study";

test("57 out of 200 rounds up from exactly 28.5%", () => {
  const grades = Array.from({ length: 200 }, (_, i) => i < 57 ? "got" as const : "missed" as const);
  expect(scoreSession(grades).accuracy).toBe(29);
});

test("two correct grades out of three round to 67%", () => {
  expect(scoreSession(["got", "missed", "got"])).toEqual({
    totalStudied: 3, correct: 2, incorrect: 1, accuracy: 67,
  });
});

test.each([
  [[], 0, 0, 0, 0],
  [["got"], 1, 1, 0, 100],
  [["missed"], 1, 0, 1, 0],
  [["got", "got"], 2, 2, 0, 100],
  [["missed", "missed"], 2, 0, 2, 0],
  [["missed", "got", "missed", "missed"], 4, 1, 3, 25],
] as const)("score for %j", (grades, totalStudied, correct, incorrect, accuracy) => {
  expect(scoreSession(grades)).toEqual({ totalStudied, correct, incorrect, accuracy });
});
