import "server-only";
import type { Grade } from "../study";

export function nextBox(box: number, grade: Grade) {
  return grade === "got" ? Math.min(5, box + 1) : 1;
}
