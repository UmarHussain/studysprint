"use client";

import { useRef, useState, type FormEvent } from "react";
import { validateDeckName } from "../lib/validation/deck";

type Props = {
  save: (id: string, name: string) => Promise<{ error: string | null; conflict?: boolean }>;
};

export function DeckForm({ save }: Props) {
  const request = useRef<{ id: string; name: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const result = validateDeckName(value);
    if (result.name === undefined) return setError(result.error);
    setPending(true);
    setError(null);
    try {
      if (request.current?.name !== result.name) {
        request.current = { id: crypto.randomUUID(), name: result.name };
      }
      const { id, name } = request.current;
      const response = await save(id, name);
      if (!response.error || response.conflict) request.current = null;
      if (response.error) setError(response.error);
      else setValue("");
    } catch {
      setError("Couldn’t confirm the save. Try again with the same name.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mb-10">
      <label htmlFor="name" className="mb-2 block font-semibold">Deck name</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="name" value={value} disabled={pending} placeholder="Enter a deck name"
          aria-invalid={!!error} aria-describedby={error ? "feedback" : undefined}
          onChange={event => { setValue(event.target.value); setError(null); }}
          className="min-w-0 flex-1 rounded-lg border border-muted bg-white px-4 py-3" />
        <button disabled={pending} className="cursor-pointer rounded-lg bg-accent px-6 py-3 font-semibold text-white hover:brightness-90 disabled:cursor-wait">
          {pending ? "Saving…" : "Create deck"}
        </button>
      </div>
      {error && <p role="alert" id="feedback" className="mt-2 text-red-800">{error}</p>}
    </form>
  );
}
