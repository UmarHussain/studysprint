import { expect, test } from "vitest";
import { validateDeckName } from "../lib/validation/deck";

test.each(["", "  \t "])("rejects blank name %j", (value) => {
  expect(validateDeckName(value)).toEqual({ error: "Deck name is required." });
});

test.each(["Z", "a".repeat(80), "📚".repeat(80)])("accepts %s after trimming", name => {
  expect(validateDeckName(" " + name + " ")).toEqual({ name });
});

test("rejects 81 characters", () => {
  expect(validateDeckName("x".repeat(81))).toEqual({ error: "Use 80 characters or fewer." });
});
