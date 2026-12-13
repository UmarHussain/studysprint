import { expect, test } from "vitest";
import { validateCard } from "../lib/validation/card";

test("empty front is rejected with Front is required", () => {
  expect(validateCard("", "answer").errors?.front).toBe("Front is required");
});

test("rejects a 201-character back", () => {
  expect(validateCard("question", "a".repeat(201)).errors?.back).toBeTruthy();
});

test.each(["", "  \t", "📖".repeat(201), null])("rejects invalid fields %j", value => {
  const { errors } = validateCard(value, value);
  expect(errors?.front).toBeTruthy();
  expect(errors?.back).toBeTruthy();
});

test.each(["a", "📖".repeat(200)])("trims and counts code points", value => {
  expect(validateCard(" " + value, value + " ")).toEqual({ front: value, back: value });
});
