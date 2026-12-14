/** Keep the visible strip in the middle copies without changing its week order. */
export function loopWeekScroll(position: number): number {
  const cycle = 460;
  if (position < cycle * 2.5) return position + cycle;
  if (position > cycle * 3.5) return position - cycle;
  return position;
}