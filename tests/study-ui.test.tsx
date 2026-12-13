// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { Study } from "../components/study";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const card = { deck_id: "deck", id: "a", front: "One?", back: "First", box: 1 };
const second = { ...card, id: "b", front: "Two?", back: "Second", box: 5 };
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });

test("reveal before grading, keep the starting cards through refreshed props and finish once", async () => {
  const user = userEvent.setup();
  const save = vi.fn().mockResolvedValue("saved");
  const view = render(<Study cards={[second, card]} save={save} />);
  expect(screen.getByText("1 of 2")).toBeTruthy();
  expect(screen.getByText("One?")).toBeTruthy();
  expect(screen.queryByText("First")).toBeNull();
  expect(screen.queryByText("Got it")).toBeNull();
  await user.tab();
  await user.keyboard("{Enter}");
  expect(screen.getByText("First")).toBeTruthy();
  await user.click(button("Missed it"));
  view.rerender(<Study cards={[card]} save={save} />);
  expect(screen.getByText("2 of 2")).toBeTruthy();
  expect(screen.getByText("Two?")).toBeTruthy();
  expect(screen.queryByText("Second")).toBeNull();
  await user.click(button("Show Answer"));
  await user.click(button("Got it"));
  expect(screen.getByText("Session Complete")).toBeTruthy();
  expect(screen.getByText("50%")).toBeTruthy();
  for (const [label, value] of [["Cards studied", "2"], ["Correct", "1"], ["Incorrect", "1"]]) {
    expect(screen.getByText(label).nextElementSibling?.textContent).toBe(value);
  }
  expect(save.mock.calls).toEqual([["deck", "a", 1, "missed"], ["deck", "b", 5, "got"]]);
});

test("pending last card blocks both grades, failure allows manual retry with answer intact", async () => {
  const user = userEvent.setup();
  let fail!: (value: string) => void;
  const save = vi.fn().mockImplementationOnce(() => new Promise(resolve => { fail = resolve; }))
    .mockResolvedValue("saved");
  render(<Study cards={[second]} save={save} />);
  await user.click(button("Show Answer"));
  await user.dblClick(button("Got it"));
  expect(button("Got it").disabled).toBe(true);
  expect(button("Missed it").disabled).toBe(true);
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Accuracy")).toBeNull();
  expect(screen.queryByText("Session Complete")).toBeNull();
  fail("failed");
  await screen.findByRole("alert");
  expect(screen.queryByText("Accuracy")).toBeNull();
  expect(screen.getByText("Second")).toBeTruthy();
  expect(screen.getByText("1 of 1")).toBeTruthy();
  await user.click(button("Got it"));
  expect(save).toHaveBeenCalledTimes(2);
  expect(screen.getByText("100%")).toBeTruthy();
  expect(screen.getByText("Cards studied").nextElementSibling?.textContent).toBe("1");
  expect(screen.getByText("Session Complete")).toBeTruthy();
});

test.each(["conflict", "uncertain", "lost"])("%s reloads without retry or credit even for matching boxes", async result => {
  const user = userEvent.setup();
  const save = vi.fn().mockResolvedValueOnce("saved");
  if (result === "lost") save.mockRejectedValueOnce(Error("lost"));
  else save.mockResolvedValueOnce(result);
  const view = render(<Study cards={[card, second]} save={save} />);
  for (let i = 0; i < 2; i++) {
    await user.click(button("Show Answer"));
    await user.click(button("Got it"));
  }
  expect(refresh).toHaveBeenCalledOnce();
  expect(screen.queryByText("Accuracy")).toBeNull();
  view.rerender(<Study cards={[{ ...card, box: 2 }, second]} save={save} />);
  expect(screen.getByRole("alert").textContent).toMatch(/confirm/i);
  expect(button("Start fresh")).toBeTruthy();
  expect(screen.queryByText("Session Complete")).toBeNull();
  expect(screen.queryByText("Second")).toBeNull();
  expect(save).toHaveBeenCalledTimes(2);
});

test("a second click inside the first submission cannot start another request", async () => {
  const user = userEvent.setup();
  const save = vi.fn().mockImplementationOnce(async () => {
    button("Missed it").click();
    return "saved";
  }).mockResolvedValue("saved");
  render(<Study cards={[card]} save={save} />);
  await user.click(button("Show Answer"));
  await user.click(button("Got it"));
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Session Complete")).toBeTruthy();
});
