import type { Locale } from "./languages";
export type SavedReply = { text: string; pinned: boolean };
export const repliesKey = (locale: Locale) => "awaaz.replies.v1." + locale;
export function readReplies(raw: string | null): SavedReply[] {
  if (!raw) return [];
  const rows: unknown = JSON.parse(raw);
  if (
    !Array.isArray(rows) ||
    rows.some(
      (row) =>
        typeof row?.text !== "string" ||
        !row.text.trim() ||
        row.text.length > 400 ||
        typeof row.pinned !== "boolean",
    )
  )
    throw Error("Could not read saved replies.");
  return rows.map(({ text, pinned }) => ({ text, pinned }));
}
export function saveReply(
  rows: SavedReply[],
  value: string,
  edit?: SavedReply,
) {
  const text = value.trim();
  if (!text || text.length > 400) throw Error("Use 1 to 400 characters.");
  if (
    rows.some(
      (row) => row !== edit && row.text.normalize() === text.normalize(),
    )
  )
    throw Error("This reply is already saved.");
  if (edit) return rows.map((row) => (row === edit ? { ...row, text } : row));
  return [{ text, pinned: true }, ...rows];
}
export function insertReply(
  reply: string,
  text: string,
  start: number,
  end: number,
) {
  const left = reply.slice(0, start),
    right = reply.slice(end);
  const before =
    left && !/\s$/.test(left) && !/^\s|^[.,!?।]/.test(text) ? " " : "";
  const after = right && !/^[\s.,!?।]/.test(right) ? " " : "";
  const prefix = left + before + text;
  const next = prefix + after + right;
  return next.length > 400 ? null : { next, cursor: prefix.length };
}
