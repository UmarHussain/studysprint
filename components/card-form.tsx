"use client";

import { useRef, useState, type FormEvent } from "react";
import { validateCard } from "../lib/validation/card";

type Props = {
  save: (id: string, front: string, back: string) => Promise<{ error: string | null; conflict?: boolean }>;
};

const labels = { front: "Front (question)", back: "Back (answer)" };

export function CardForm({ save }: Props) {
  const request = useRef<{ id: string; front: string; back: string } | null>(null);
  const [values, setValues] = useState({ front: "", back: "" });
  const [errors, setErrors] = useState<{ front?: string; back?: string; save?: string }>({});
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const parsed = validateCard(values.front, values.back);
    if (parsed.errors) return setErrors(parsed.errors);
    const { front, back } = parsed;
    setPending(true);
    setErrors({});
    try {
      if (request.current?.front !== front || request.current.back !== back) {
        request.current = { id: crypto.randomUUID(), front, back };
      }
      const response = await save(request.current.id, front, back);
      if (!response.error || response.conflict) request.current = null;
      if (response.error) setErrors({ save: response.error });
      else setValues({ front: "", back: "" });
    } catch {
      setErrors({ save: "Couldn’t confirm the save. Retry with the same question and answer." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="my-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {(["front", "back"] as const).map(field => (
          <div key={field}>
            <label htmlFor={field} className="mb-2 block font-semibold">{labels[field]}</label>
            <textarea id={field} rows={3} disabled={pending} value={values[field]}
              aria-invalid={!!errors[field]} aria-describedby={errors[field] ? field + "-error" : undefined}
              onChange={event => {
                setValues({ ...values, [field]: event.target.value });
                setErrors({ ...errors, [field]: undefined, save: undefined });
              }}
              className="block w-full rounded-lg border border-muted bg-white px-4 py-3" />
            {errors[field] && <p id={field + "-error"} role="alert" className="mt-2 text-red-800">{errors[field]}</p>}
          </div>
        ))}
      </div>
      <button disabled={pending} className="mt-4 w-full cursor-pointer rounded-lg bg-accent px-6 py-3 font-semibold text-white hover:brightness-90 disabled:cursor-wait sm:w-auto">
        {pending ? "Saving…" : "Add card"}
      </button>
      {errors.save && <p role="alert" className="mt-2 text-red-800">{errors.save}</p>}
    </form>
  );
}
