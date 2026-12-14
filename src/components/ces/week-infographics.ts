/** Official weekly infographics bundled per language; English falls back to Spanish until supplied. */
const files = import.meta.glob<{ url: string }>('@/assets/infographics/*.asset.json', { eager: true, import: 'default' });

const byKey: Record<string, string> = {};
for (const [path, asset] of Object.entries(files)) {
  const m = path.match(/([a-z]{2})-week-(\d+)\.jpg\.asset\.json$/);
  if (m) byKey[`${m[1]}-${m[2]}`] = asset.url;
}

export function officialInfographic(week: number, language: string): string | null {
  return byKey[`${language}-${week}`] ?? byKey[`es-${week}`] ?? null;
}
