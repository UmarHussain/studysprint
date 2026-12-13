export function validateDeckName(value: string) {
  const name = value.trim();
  if (!name) return { error: "Deck name is required." };
  if (Array.from(name).length > 80) return { error: "Use 80 characters or fewer." };
  return { name };
}
