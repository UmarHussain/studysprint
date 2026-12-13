import type { Card } from "./server/cards";

export type Grade = "got" | "missed";

export function scoreSession(outcomes: readonly Grade[]) {
  const totalStudied = outcomes.length;
  const correct = outcomes.filter(grade => grade === "got").length;
  const incorrect = totalStudied - correct;
  // Multiply first so exact half percentages stay exact until rounding.
  const accuracy = totalStudied ? Math.round(100 * correct / totalStudied) : 0;
  return { totalStudied, correct, incorrect, accuracy };
}

type Session = {
  queue: Card[];
  outcomes: Grade[];
  status: "hidden" | "revealed" | "pending" | "failed" | "restart";
};

export function startSession(cards: Card[]): Session {
  // getDeck supplies chronological order with ID ties. Stable sorting preserves it within boxes.
  return { queue: [...cards].sort((a, b) => a.box - b.box), outcomes: [], status: "hidden" };
}

type Event = "reveal" | "pending" | "failed" | "restart" | Grade;

export function canGrade(state: Session) {
  return state.status === "revealed" || state.status === "failed";
}

export function study(state: Session, event: Event): Session {
  if (state.outcomes.length === state.queue.length) return state;
  if (event === "reveal") {
    return state.status === "hidden" ? { ...state, status: "revealed" } : state;
  }
  if (event === "pending") {
    return canGrade(state) ? { ...state, status: "pending" } : state;
  }
  if (state.status !== "pending") return state;
  if (event === "restart") return { queue: [], outcomes: [], status: "restart" };
  if (event === "failed") return { ...state, status: "failed" };
  return { ...state, outcomes: [...state.outcomes, event], status: "hidden" };
}
