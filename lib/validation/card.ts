function fieldError(label: string, value: string) {
  if (!value) return label + " is required";
  if (Array.from(value).length > 200) return "Use 200 characters or fewer.";
}

export function validateCard(question: unknown, answer: unknown) {
  const front = typeof question === "string" ? question.trim() : "";
  const back = typeof answer === "string" ? answer.trim() : "";
  const errors = { front: fieldError("Front", front), back: fieldError("Back", back) };
  if (errors.front || errors.back) return { errors };
  return { front, back };
}
