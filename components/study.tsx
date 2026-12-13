"use client";

import { useReducer, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Card } from "../lib/server/cards";
import type { assess } from "../app/study-actions";
import { canGrade, scoreSession, startSession, study, type Grade } from "../lib/study";

const action = "cursor-pointer rounded-lg px-4 py-4 font-semibold hover:brightness-90 disabled:opacity-60";

export function Study({ cards, save }: { cards: Card[]; save: typeof assess }) {
  const [session, dispatch] = useReducer(study, cards, startSession);
  const { queue, outcomes, status } = session;
  const card = queue[outcomes.length];
  const locked = useRef(false);
  const router = useRouter();
  const pending = status === "pending";

  async function submit(grade: Grade) {
    if (locked.current || !canGrade(session)) return;
    locked.current = true;
    dispatch("pending");
    const result = await save(card.deck_id, card.id, card.box, grade).catch(() => "uncertain");
    if (result !== "saved" && result !== "failed") {
      // A matching box on reload cannot identify which visitor made the change.
      dispatch("restart");
      router.refresh();
      return;
    }
    dispatch(result === "saved" ? grade : "failed");
    locked.current = false;
  }

  if (status === "restart") {
    return (
      <div className="mt-8">
        <p role="alert" className="mb-4">We couldn’t confirm your last grade. Start a new session with the latest saved cards.</p>
        <button className={action + " bg-accent text-white"} onClick={() => window.location.reload()}>
          Start fresh
        </button>
      </div>
    );
  }
  if (!card) return queue.length ? <Results deckId={queue[0].deck_id} outcomes={outcomes} /> : null;
  return (
    <section aria-label="Study">
      <p className="mt-3 text-muted tabular-nums" aria-live="polite">{outcomes.length + 1} of {queue.length}</p>
      <div className="my-6 flex min-h-64 flex-col justify-center rounded-xl border border-line bg-white p-6 text-center whitespace-pre-wrap wrap-anywhere sm:p-10">
        <h2 className="text-2xl font-semibold sm:text-3xl">{card.front}</h2>
        {status !== "hidden" && (
          <p role="status" className="mt-6 border-t border-line pt-6 text-xl">{card.back}</p>
        )}
      </div>
      {status === "hidden" ? (
        <button className={action + " w-full bg-accent text-white"} onClick={() => dispatch("reveal")}>
          Show Answer
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button disabled={pending} className={action + " border border-muted bg-white"} onClick={() => submit("missed")}>
            Missed it
          </button>
          <button disabled={pending} className={action + " bg-accent text-white"} onClick={() => submit("got")}>
            Got it
          </button>
        </div>
      )}
      {pending && <p role="status" className="mt-4">Saving…</p>}
      {status === "failed" && (
        <p role="alert" className="mt-4 text-red-800">Couldn’t save. Choose your grade again to retry.</p>
      )}
    </section>
  );
}

function Results({ deckId, outcomes }: { deckId: string; outcomes: Grade[] }) {
  const deckPath = "/decks/" + deckId;
  const { totalStudied, correct, incorrect, accuracy } = scoreSession(outcomes);
  return (
    <section aria-labelledby="results" className="mx-auto mt-6 max-w-md">
      <div role="status" className="rounded-xl border border-line bg-white p-5 sm:p-8">
        <h2 id="results" className="text-center text-2xl font-bold sm:text-3xl">Session Complete</h2>
        <dl className="mt-5 space-y-2 tabular-nums">
          <div className="flex justify-between"><dt>Cards studied</dt><dd>{totalStudied}</dd></div>
          <div className="flex justify-between"><dt>Correct</dt><dd>{correct}</dd></div>
          <div className="flex justify-between"><dt>Incorrect</dt><dd>{incorrect}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
            <dt>Accuracy</dt><dd>{accuracy}%</dd>
          </div>
        </dl>
      </div>
      {/* Native navigation remounts the reducer and requests the dynamic page again. */}
      <form method="get" action={deckPath + "/study"} className="mt-4 grid gap-3">
        <button type="submit" className={action + " bg-accent text-white"}>Study Again</button>
        <a href={deckPath} className={action + " border border-muted bg-white text-center"}>Back to Deck</a>
      </form>
    </section>
  );
}
