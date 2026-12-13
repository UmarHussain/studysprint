// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { DeckForm } from "../components/deck-form";

afterEach(cleanup);

test("shows validation inline before sending", async () => {
  const save = vi.fn();
  const user = userEvent.setup();
  render(<DeckForm save={save} />);
  await user.type(screen.getByLabelText("Deck name"), "  {Enter}");
  expect(screen.getByRole("alert").textContent).toBe("Deck name is required.");
  expect(save).not.toHaveBeenCalled();
});

test("blocks double clicks and preserves input for a manual retry", async () => {
  const user = userEvent.setup();
  let fail!: (result: { error: string }) => void;
  const save = vi.fn().mockImplementationOnce(() => new Promise(resolve => { fail = resolve; }))
    .mockResolvedValue({ error: null });
  render(<DeckForm save={save} />);
  const field = screen.getByLabelText<HTMLInputElement>("Deck name");
  const button = screen.getByRole<HTMLButtonElement>("button");
  await user.type(field, " Bio ");
  await user.dblClick(button);
  expect(save).toHaveBeenCalledTimes(1);
  expect(save).toHaveBeenCalledWith(expect.stringMatching(/^[a-f0-9-]{36}$/), "Bio");
  expect(button.disabled).toBe(true);
  fail({ error: "Save failed" });
  expect((await screen.findByRole("alert")).textContent).toBe("Save failed");
  expect(field.value).toBe(" Bio ");
  await user.click(button);
  expect(save).toHaveBeenCalledTimes(2);
  expect(field.value).toBe("");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("uncertain saves retain the original UUID and normalized payload until success", async () => {
  const user = userEvent.setup();
  const save = vi.fn().mockRejectedValueOnce(new Error("lost"))
    .mockResolvedValueOnce({ error: "Unconfirmed" }).mockResolvedValue({ error: null });
  render(<DeckForm save={save} />);
  const field = screen.getByLabelText<HTMLInputElement>("Deck name");
  await user.type(field, " Bio {Enter}");
  const [id, name] = save.mock.calls[0];
  expect(id).toMatch(/^[a-f0-9-]{36}$/);
  expect(name).toBe("Bio");
  expect(field.value).toBe(" Bio ");
  await user.type(field, " {Enter}");
  await user.type(field, "{Enter}");
  expect(save.mock.calls).toEqual([[id, name], [id, name], [id, name]]);
  expect(field.value).toBe("");
  await user.type(field, "Bio{Enter}");
  expect(save.mock.calls[3][0]).not.toBe(id);
});

test("changed names and confirmed conflicts start new requests without clearing failed input", async () => {
  const user = userEvent.setup();
  const save = vi.fn().mockRejectedValueOnce(Error("lost"))
    .mockResolvedValueOnce({ error: "Conflict", conflict: true }).mockResolvedValue({ error: null });
  render(<DeckForm save={save} />);
  const field = screen.getByLabelText<HTMLInputElement>("Deck name");
  await user.type(field, "Bio{Enter}");
  await user.type(field, "logy{Enter}");
  expect(field.value).toBe("Biology");
  await user.type(field, "{Enter}");
  expect(new Set(save.mock.calls.map(([id]) => id)).size).toBe(3);
  expect(save.mock.calls.map(([, name]) => name)).toEqual(["Bio", "Biology", "Biology"]);
});
