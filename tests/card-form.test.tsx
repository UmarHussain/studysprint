// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { CardForm } from "../components/card-form";

afterEach(cleanup);

function setup(save = vi.fn()) {
  render(<CardForm save={save} />);
  return {
    user: userEvent.setup(), save,
    front: screen.getByLabelText<HTMLTextAreaElement>(/Front/),
    back: screen.getByLabelText<HTMLTextAreaElement>(/Back/),
    button: screen.getByRole<HTMLButtonElement>("button"),
  };
}

test("shows both inline errors before sending", async () => {
  const { user, button, save } = setup();
  await user.click(button);
  expect(screen.getAllByRole("alert").map(e => e.textContent)).toEqual(["Front is required", "Back is required"]);
  expect(save).not.toHaveBeenCalled();
});

test("pending blocks double clicks, preserves inputs on failure and clears after retry", async () => {
  let fail!: (value: { error: string }) => void;
  const { user, front, back, save, button } = setup(vi.fn()
    .mockImplementationOnce(() => new Promise(resolve => { fail = resolve; }))
    .mockResolvedValue({ error: null }));
  await user.type(front, " Q ");
  await user.type(back, " A ");
  await user.dblClick(button);
  expect(button.disabled).toBe(true);
  expect(save).toHaveBeenCalledTimes(1);
  fail({ error: "Failed" });
  expect((await screen.findByRole("alert")).textContent).toBe("Failed");
  expect([front.value, back.value]).toEqual([" Q ", " A "]);
  await user.click(button);
  expect([front.value, back.value]).toEqual(["", ""]);
});

test("retries reuse normalized payload and UUID until success, edits or conflicts", async () => {
  const { user, front, back, save, button } = setup(vi.fn()
    .mockRejectedValueOnce(Error("lost")).mockResolvedValueOnce({ error: "Uncertain" })
    .mockResolvedValueOnce({ error: "Conflict", conflict: true }).mockResolvedValue({ error: null }));
  await user.type(front, " Q ");
  await user.type(back, " A ");
  await user.click(button);
  await user.type(back, " ");
  await user.click(button);
  expect(save.mock.calls[0]).toEqual([expect.stringMatching(/^[a-f0-9-]{36}$/), "Q", "A"]);
  expect(save.mock.calls[1]).toEqual(save.mock.calls[0]);
  await user.type(front, "2");
  await user.click(button);
  await user.click(button);
  await user.type(front, "Q 2");
  await user.type(back, "A");
  await user.click(button);
  expect(new Set(save.mock.calls.map(([key]) => key)).size).toBe(4);
});
