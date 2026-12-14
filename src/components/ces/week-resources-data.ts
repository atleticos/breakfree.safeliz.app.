import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { signSharedMedia } from '@/lib/shared-media.functions';

export const magazineLanguages = ['es', 'en', 'fr', 'pt'] as const;
export type MagazineLanguage = (typeof magazineLanguages)[number];
export const languageLabels: Record<MagazineLanguage, string> = { es: 'Español', en: 'English', fr: 'Français', pt: 'Português' };

const pointers = import.meta.glob<{ url: string }>('../../assets/magazines/*.pdf.asset.json', { eager: true, import: 'default' });
/** Original magazine PDFs supplied by the centre, keyed by `week-language`. */
export const bundledMagazines: Record<string, string> = Object.fromEntries(
  Object.entries(pointers).map(([path, value]) => [path.match(/week-(\d\d)-(\w\w)\.pdf/)!.slice(1).map((v, i) => (i === 0 ? Number(v) : v)).join('-'), value.url]),
);

export type WeekResourceRow = { week: number; medical_video_urls: Partial<Record<MagazineLanguage, string>>; medical_notes: string; infographic_path: string | null; magazine_paths: Partial<Record<MagazineLanguage, string>> };
export const BUCKET = 'program-resources';

export const weekResourcesOptions = () => queryOptions({
  queryKey: ['program-week-resources'],
  queryFn: async () => {
    const { data, error } = await supabase.from('program_week_resources').select('week,medical_video_urls,medical_notes,infographic_path,magazine_paths');
    if (error) throw error;
    return (data ?? []) as WeekResourceRow[];
  },
  staleTime: 60_000,
});

async function signOne(path: string) {
  const signed = await signSharedMedia({ data: { bucket: BUCKET, paths: [path] } }).catch(() => ({} as Record<string, string>));
  return signed[path] ?? null;
}
/** Returns a URL usable online: staff-uploaded file (signed) or the original bundled magazine. */
export async function magazineUrl(row: WeekResourceRow | undefined, week: number, lang: MagazineLanguage) {
  const path = row?.magazine_paths?.[lang];
  if (path) { const url = await signOne(path); if (url) return url; }
  return bundledMagazines[`${week}-${lang}`] ?? null;
}
export async function infographicUrl(row: WeekResourceRow | undefined) {
  if (!row?.infographic_path) return null;
  return signOne(row.infographic_path);
}
export function vimeoEmbed(url: string) {
  const id = url.match(/vimeo\.com\/(?:video\/|channels\/[^/]+\/|groups\/[^/]+\/videos\/)?(\d+)(?:\/(\w+))?/);
  if (!id) return null;
  const hash = url.match(/[?&]h=(\w+)/)?.[1] ?? id[2];
  return `https://player.vimeo.com/video/${id[1]}${hash ? `?h=${hash}` : ''}`;
}
/** Official weekly medical-advice videos supplied by the centre (week → language → Vimeo link). */
const v = (id: string) => `https://vimeo.com/${id}`;
export const officialMedicalVideos: Record<number, Record<MagazineLanguage, string>> = {
  1: { pt: v('1191948566/da56d805bc'), en: v('1195658871/80f65a0600'), fr: v('1195927815/b968113bcd'), es: v('1195660063/2024f9972e') },
  2: { pt: v('1191948567/fb441a29b3'), en: v('1195658874/885625164f'), fr: v('1195922926/5fe6a1da5c'), es: v('1195660065/b36a903ac8') },
  3: { pt: v('1191948571/f8491ce2d5'), en: v('1195658870/74d3a33d18'), fr: v('1195922925/e4e32891f9'), es: v('1195660064/033151982a') },
  4: { pt: v('1191948570/e41d6614a5'), en: v('1195658872/688e606a6c'), fr: v('1195922923/542810b336'), es: v('1195660062/272ba53a8a') },
  5: { pt: v('1191948615/3a775408b1'), en: v('1195658972/1e7a6a6e8a'), fr: v('1195922924/d7e461cf00'), es: v('1195660162/21a5c173a3') },
  6: { pt: v('1191948651/781c13abe1'), en: v('1195658999/1aa2089029'), fr: v('1195922986/0220d5baf1'), es: v('1195660171/2c310c4bf5') },
  7: { pt: v('1191948656/22d258f512'), en: v('1195659006/90a882d721'), fr: v('1195922984/c8c745f54a'), es: v('1195660174/da66ef88bc') },
  8: { pt: v('1191948660/7f12c339d6'), en: v('1195659007/741812a1f0'), fr: v('1195922994/eff1fe2741'), es: v('1195660176/02a4a7aa05') },
  9: { pt: v('1191948666/b246ba362d'), en: v('1195659026/011333d722'), fr: v('1195922999/ea44fb7d2a'), es: v('1195660261/481dbb8a19') },
  10: { pt: v('1191948746/9374b91b7b'), en: v('1195659105/440c15b5e5'), fr: v('1195927816/ccbcc16bab'), es: v('1195660289/e45a7ba8bb') },
};
/** Staff-uploaded link for the user's language wins; otherwise the official video in that language. */
export function medicalVideoFor(row: WeekResourceRow | undefined, lang: MagazineLanguage, week?: number) {
  const urls = row?.medical_video_urls ?? {};
  const official = officialMedicalVideos[week ?? row?.week ?? 0];
  return urls[lang] || official?.[lang] || urls.es || official?.es || '';
}
