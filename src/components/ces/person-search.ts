// Matches a person by any word of the query against name (first/last) and email; accents and case ignored.
const norm = (v: string) => v.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
export function matchesPerson(query: string, ...fields: (string | null | undefined)[]): boolean {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = norm(fields.filter(Boolean).join(' '));
  return words.every(w => hay.includes(w));
}
/** First word of a person's name, for compact places such as the league podium. */
export const firstName = (name: string | null | undefined): string => (name ?? '').trim().split(/\s+/)[0] ?? '';
